import { render, screen } from '@testing-library/react'
import ApplyPage from '../pages/apply/ApplyPage'

test('render judul lamaran', ()=>{
  render(<ApplyPage />)
  expect(screen.getByText(/Lamaran/i)).toBeInTheDocument()
})
