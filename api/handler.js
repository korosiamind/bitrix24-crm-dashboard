export default function handler(req, res) {
  res.setHeader('X-Frame-Options', 'ALLOWALL');
  res.setHeader('Content-Security-Policy', "frame-ancestors *");

  // Build target URL preserving any params Bitrix24 passed
  const query = new URLSearchParams(req.query).toString();
  const target = query ? `/?${query}` : '/';

  // Return HTML that redirects client-side — avoids POST→POST redirect issue
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.status(200).send(`<!DOCTYPE html>
<html>
<head>
  <meta http-equiv="refresh" content="0; url=${target}">
</head>
<body>
  <script>window.location.replace(${JSON.stringify(target)});</script>
</body>
</html>`);
}
