import { render, screen } from '@testing-library/react'
import JobListing from '../pages/jobs/JobListing'

test('memunculkan daftar lowongan', ()=>{
  render(<JobListing />)
  expect(screen.getByText(/Lowongan/i)).toBeInTheDocument()
})
