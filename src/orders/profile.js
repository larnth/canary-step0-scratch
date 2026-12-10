// Answers GET /profile. A request may arrive with no signed-in user;
// the service should answer 401 for it, not fail.
export function profileResponse(request) {
  const name = request?.user?.name;
  if (!name) return { status: 401, body: { error: 'unauthorized' } };
  return { status: 200, body: { name, greeting: `Hello, ${name}` } };
}
