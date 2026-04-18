const arg = "/telegram auto";
if (arg.startsWith("/telegram")) {
  console.error("✅ Auto-notifications ENABLED");
  console.log(JSON.stringify({continue: false}));
}
