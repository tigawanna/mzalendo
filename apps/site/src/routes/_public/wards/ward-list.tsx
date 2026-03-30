import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_public/wards/ward-list')({
  component: RouteComponent,
  ssr: false,
})

function RouteComponent() {
  return <div>Hello "/_public/wards/ward-list"!</div>
}
