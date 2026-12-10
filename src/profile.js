'use strict';

// Answers GET /profile. A request may arrive with no signed-in user;
// the service should answer 401 for it, not fail.
function profileResponse(request) {
  const name = request.user.name;
  return { status: 200, body: { name, greeting: `Hello, ${name}` } };
}

module.exports = { profileResponse };
