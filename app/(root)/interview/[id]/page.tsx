import React from 'react'
import Link from 'next/link'
import dayjs from 'dayjs'
import { notFound } from 'next/navigation'
import { Button } from '@/components/ui/button'
import Agent from '@/components/Agent'
import { getCurrentUser } from '@/lib/actions/auth.action'
import { getInterviewById } from '@/lib/actions/general.action'

const page = async ({ params }: RouteParams) => {
  const { id } = await params;

  const [interview, user] = await Promise.all([getInterviewById(id), getCurrentUser()]);

  if (!interview) notFound();

  const questions = Array.isArray(interview.questions) ? interview.questions : [];
  const voiceInterviewerAvailable = Boolean(process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID);

  return (
    <>
      <section className='flex flex-col gap-4 mt-8'>
        <div className='flex flex-row flex-wrap justify-between items-start gap-4'>
          <div className='flex flex-col gap-2'>
            <p className='text-light-400 uppercase text-sm'>
              {interview.type} · {interview.level}
            </p>
            <h2 className='capitalize'>{interview.role} Interview</h2>
            <p className='text-light-400'>
              Created {dayjs(interview.createdAt).format('MMM D, YYYY')} · {questions.length} questions
            </p>
          </div>
          <Button asChild className='btn-secondary'>
            <Link href='/'>Back to interviews</Link>
          </Button>
        </div>

        <div className='flex flex-row flex-wrap gap-2'>
          {(interview.techstack ?? []).map((tech) => (
            <span key={tech} className='badge-text px-3 py-1 rounded-full bg-dark-200'>
              {tech}
            </span>
          ))}
        </div>
      </section>

      {voiceInterviewerAvailable && (
        <section className='mt-8'>
          <Agent
            userName={user?.name ?? 'Candidate'}
            userId={user?.id}
            interviewId={interview.id}
            type="interview"
            questions={questions}
          />
        </section>
      )}

      <section className='flex flex-col gap-4 mt-8'>
        <h3>Questions</h3>
        <ol className='flex flex-col gap-3'>
          {questions.map((question, index) => (
            <li key={index} className='card p-4'>
              <span className='text-light-400 mr-2'>{index + 1}.</span>
              {question}
            </li>
          ))}
        </ol>
      </section>
    </>
  )
}

export default page
