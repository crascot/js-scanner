const portsToScan = [80, 443, 3000, 5000, 8080, 9222];

function scanPortWithImgHost(host, port, timeout = 1000) {
  return new Promise((resolve) => {
    const img = new Image();

    img.onload = () => resolve(true);
    img.onerror = () => resolve(false);

    img.src = `http://${host}:${port}/favicon.ico?${Date.now()}`;

    setTimeout(() => {
      resolve(false);
    }, timeout);
  });
}

async function scanAllPorts(host, listId) {
  const resultsEl = document.getElementById(listId);
  for (const port of portsToScan) {
    await scanPortWithImgHost(host, port);
    const li = document.createElement("li");
    li.textContent = `${host}:${port}`;
    li.style.color = "gray";
    resultsEl.appendChild(li);
  }
}

(async function () {
  await scanAllPorts("localhost", "localhost-results");

  getLocalIPs((ips) => {
    if (ips.length === 0) {
      const ul = document.getElementById("localip-results");
      const li = document.createElement("li");
      li.textContent = "Local IP not found";
      li.style.color = "red";
      ul.appendChild(li);
      return;
    }

    scanAllPorts(ips[0], "localip-results");
  });
})();
