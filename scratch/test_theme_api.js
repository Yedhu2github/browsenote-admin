async function testApi() {
  console.log("Testing GET /api/settings/theme...");
  const getRes = await fetch("http://localhost:3000/api/settings/theme");
  const getData = await getRes.json();
  console.log("GET Response:", getData);

  console.log("Testing PATCH /api/settings/theme...");
  const patchRes = await fetch("http://localhost:3000/api/settings/theme", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ theme: "light" }),
  });
  const patchData = await patchRes.json();
  console.log("PATCH Response:", patchData);

  console.log("Verifying PATCH result via GET...");
  const verifyRes = await fetch("http://localhost:3000/api/settings/theme");
  const verifyData = await verifyRes.json();
  console.log("Verify GET Response:", verifyData);
}

testApi().catch(console.error);
