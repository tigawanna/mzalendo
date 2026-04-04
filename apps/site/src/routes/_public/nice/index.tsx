import { createFileRoute } from '@tanstack/react-router'
import { NiceList } from './-components/NiceList'

export const Route = createFileRoute('/_public/nice/')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <div className='w-full h-full min-h-screen flex flex-col items-center justify-center'>
      <NiceList />
    </div>
  )
}
