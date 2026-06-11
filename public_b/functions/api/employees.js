export async function onRequestGet(context) {
  const { results } = await context.env.DB.prepare("SELECT * FROM employees").all();
  return new Response(JSON.stringify({ data: results }), { headers: { "Content-Type": "application/json" } });
}

export async function onRequestPost(context) {
  const { first_name, last_name, email, department, role } = await context.request.json();
  
  if (!first_name || !last_name || !email || !department || !role) {
    return new Response(JSON.stringify({ error: "Validation Failure. All parameters required." }), { status: 400 });
  }
  
  const id = crypto.randomUUID();
  await context.env.DB.prepare("INSERT INTO employees (id, first_name, last_name, email, department, role) VALUES (?, ?, ?, ?, ?, ?)")
    .bind(id, first_name, last_name, email, department, role).run();
    
  return new Response(JSON.stringify({ success: true, id }), { status: 201 });
}

export async function onRequestDelete(context) {
  const url = new URL(context.request.url);
  const id = url.searchParams.get('id');
  if (!id) return new Response("Missing transaction parameters", { status: 400 });

  await context.env.DB.prepare("DELETE FROM employees WHERE id = ?").bind(id).run();
  return new Response(JSON.stringify({ success: true }));
}
