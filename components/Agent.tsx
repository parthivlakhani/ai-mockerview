"use client";

import React, { useEffect, useState } from 'react'
import Image from 'next/image'
import { toast } from 'sonner'
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';
import { vapi } from '@/lib/vapi.sdk'

enum CallStatus{
    INACTIVE = 'INACTIVE',
    CONNECTING = 'CONNECTING',
    ACTIVE = 'ACTIVE',
    FINISHED = 'FINISHED'
}

interface SavedMessage{
    role: 'user' | 'system' | 'assistant';
    content: string;
}

const Agent = ({userName, userId, type, questions}: AgentProps) => {

  const router = useRouter();
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [callStatus, setCallStatus] = useState<CallStatus>(CallStatus.INACTIVE);
  const [messages, setMessages] = useState<SavedMessage[]>([]);

  useEffect(()=>{
    const onCallStart = ()=>setCallStatus(CallStatus.ACTIVE);
    const onCallEnd = () => setCallStatus(CallStatus.FINISHED);

    const onMessage = (message:Message)=>{
        if(message.type==='transcript' && message.transcriptType==='final'){
            const newMessage = { role: message.role, content: message.transcript}

            setMessages((prev)=> [...prev, newMessage]);
        }
    }

    const onSpeechStart = ()=>setIsSpeaking(true);
    const onSpeechEnd = ()=> setIsSpeaking(false);

    // Vapi reports failures as an HTTP Response, not an Error, so read the
    // message out of the body. Without this the call button just sat on "..."
    // for ever with no explanation.
    const onError = async (error: unknown) => {
      console.log('Vapi error', error);

      let message = 'The call could not start. Please try again.';

      const response = error as { json?: () => Promise<unknown> };
      if (response && typeof response.json === 'function') {
        try {
          const data = await response.json() as { message?: string };
          if (data?.message) message = data.message;
        } catch {
          // keep the default message
        }
      } else if (error instanceof Error && error.message) {
        message = error.message;
      }

      setCallStatus(CallStatus.INACTIVE);
      toast.error(message);
    };

    vapi.on('call-start', onCallStart);
    vapi.on('call-end', onCallEnd);
    vapi.on('message', onMessage);
    vapi.on('speech-start', onSpeechStart);
    vapi.on('speech-end', onSpeechEnd);
    vapi.on('error', onError);

    return ()=>{
        vapi.off('call-start', onCallStart);
        vapi.off('call-end', onCallEnd);
        vapi.off('message', onMessage);
        vapi.off('speech-start', onSpeechStart);
        vapi.off('speech-end', onSpeechEnd);
        vapi.off('error', onError);
    }
  },[])

  useEffect(()=>{
    if(callStatus === CallStatus.FINISHED) router.push('/');
  },[callStatus, router])

  const handleCall = async () => {
    setCallStatus(CallStatus.CONNECTING);

    try {
      if (type === 'generate') {
        const workflowId = process.env.NEXT_PUBLIC_VAPI_WORKFLOW_ID;

        if (!workflowId) throw new Error('Voice generation is not configured.');

        await vapi.start(workflowId, {
          variableValues: {
            username: userName,
            userid: userId,
          }
        });
      } else {
        const assistantId = process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID;

        if (!assistantId) throw new Error('The voice interviewer is not configured.');

        const formattedQuestions = (questions ?? []).map((question) => `- ${question}`).join('\n');

        await vapi.start(assistantId, {
          variableValues: {
            questions: formattedQuestions,
          }
        });
      }
    } catch (error) {
      console.log('Vapi start failed', error);
      setCallStatus(CallStatus.INACTIVE);
      toast.error(error instanceof Error ? error.message : 'The call could not start.');
    }
  }

  const handleDisconnect = async ()=>{
    setCallStatus(CallStatus.FINISHED);
    vapi.stop();
  }

  const latestMessage = messages[messages.length-1]?.content;
  const isCallInactiveOrFinished = callStatus === CallStatus.INACTIVE || callStatus === CallStatus.FINISHED;
  return (
    <>
        <div className='call-view'>
            <div className="card-interviewer">
                <div className="avatar">
                    <Image src="/ai-avatar.png" alt="vapi" width={65} height={54} className="object-cover" />
                    {isSpeaking && <span className='animate-speak'/>}
                </div>
                <h3>AI Interviewer</h3>
            </div>
            <div className='card-border'>
                <div className="card-content">
                    <Image src="/user-avatar.png" alt='user avatar' width={540} height={540} className='rounded-full object-cover size-[120px]' />
                    <h3>{userName}</h3>
                </div>
            </div>
        </div>

        {messages.length > 0 && (
            <div className="trasncript border">
                <div className="transcript">
                    <p key={latestMessage} className={cn('transition-opacity duration-500 opacity-0', 'animate-fadeIn opacity-100')}>
                        {latestMessage}
                    </p>
                </div>
            </div>
        )}
        <div className="w-full flex justify-center">
            {callStatus !== 'ACTIVE' ? (
                <button className='relative btn-call' onClick={handleCall}>
                    <span className={cn('absolute animate-ping rounded-full opacity-75', callStatus !== 'CONNECTING' && 'hidden')}
                    />

                    <span>
                        {isCallInactiveOrFinished ? 'Call' : '. . .'}
                    </span>
                </button>
            ) : (
                <button className='btn-disconnect' onClick={handleDisconnect}>
                    End
                </button>
            )}
        </div>
    </>
  )
}

export default Agent
