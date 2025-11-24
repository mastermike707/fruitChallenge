import { Link, Outlet, createRootRoute } from '@tanstack/react-router'

export const Route = createRootRoute({
  component: () => (
    <>
      <div className="p-4 flex gap-4 border-b border-gray-200">
        <Link to="/" className="text-blue-600 hover:underline [&.active]:font-bold">
          Fruits List
        </Link>
      </div>
      <div className="p-4">
        <Outlet />
      </div>
    </>
  ),
})
