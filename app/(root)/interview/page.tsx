import React from 'react'
import InterviewForm from '@/components/InterviewForm'

const page = () => {
  return (
    <>
      <section className='flex flex-col gap-2 mt-8'>
        <h2>Create an Interview</h2>
        <p>Pick a role, level and stack. The questions are written for you and saved to your account.</p>
      </section>

      <section className='flex justify-center mt-8'>
        <InterviewForm />
      </section>
    </>
  )
}

export default page
