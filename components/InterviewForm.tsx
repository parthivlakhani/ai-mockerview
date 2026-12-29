"use client";

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'

const LEVELS = ['Junior', 'Mid', 'Senior'];
const TYPES = ['Technical', 'Behavioural', 'Mixed'];

const InterviewForm = () => {
  const router = useRouter();
  const [role, setRole] = useState('');
  const [level, setLevel] = useState(LEVELS[0]);
  const [type, setType] = useState(TYPES[0]);
  const [techstack, setTechstack] = useState('');
  const [amount, setAmount] = useState('5');
  const [isGenerating, setIsGenerating] = useState(false);

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!role.trim() || !techstack.trim()) {
      toast.error('Add a role and at least one technology.');
      return;
    }

    setIsGenerating(true);

    try {
      const response = await fetch('/api/vapi/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role: role.trim(),
          level,
          type,
          techstack: techstack.trim(),
          amount: Number(amount),
        }),
      });

      const result = await response.json().catch(() => null);

      if (!response.ok || !result?.success) {
        toast.error(result?.error || 'The interview could not be generated.');
        return;
      }

      toast.success('Interview created.');

      if (result.id) {
        router.push(`/interview/${result.id}`);
      } else {
        router.push('/');
      }
    } catch (error) {
      console.log(error);
      toast.error('The interview could not be generated.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className='card-border lg:min-w-[566px]'>
      <form onSubmit={onSubmit} className='flex flex-col gap-6 card py-10 px-8'>
        <div className='flex flex-col gap-2'>
          <label className='label' htmlFor='role'>Role</label>
          <input
            id='role'
            className='input'
            value={role}
            onChange={(event) => setRole(event.target.value)}
            placeholder='Frontend Developer'
            maxLength={80}
            required
          />
        </div>

        <div className='flex flex-col gap-2'>
          <label className='label' htmlFor='level'>Experience level</label>
          <select
            id='level'
            className='input'
            value={level}
            onChange={(event) => setLevel(event.target.value)}
          >
            {LEVELS.map((option) => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
        </div>

        <div className='flex flex-col gap-2'>
          <label className='label' htmlFor='type'>Focus</label>
          <select
            id='type'
            className='input'
            value={type}
            onChange={(event) => setType(event.target.value)}
          >
            {TYPES.map((option) => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
        </div>

        <div className='flex flex-col gap-2'>
          <label className='label' htmlFor='techstack'>Tech stack</label>
          <input
            id='techstack'
            className='input'
            value={techstack}
            onChange={(event) => setTechstack(event.target.value)}
            placeholder='React, TypeScript, Next.js'
            required
          />
        </div>

        <div className='flex flex-col gap-2'>
          <label className='label' htmlFor='amount'>Number of questions</label>
          <input
            id='amount'
            className='input'
            type='number'
            min={1}
            max={20}
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
          />
        </div>

        <Button className='btn' type='submit' disabled={isGenerating}>
          {isGenerating ? 'Generating questions...' : 'Generate interview'}
        </Button>
      </form>
    </div>
  )
}

export default InterviewForm
