// для корректной работы в браузере chome нужно отключить флаг Anonymize local IPs exposed by WebRTC.
// chrome://flags/#enable-webrtc-hide-local-ips-with-mdns

const scanPorts = [80, 8080];
const batchSize = 20;
const delayBetweenBatches = 300;

function getSubnetBase(ip) {
  const parts = ip.split(".");
  parts[3] = "0";
  return parts.join(".");
}

function generateSubnetIPs(base) {
  const parts = base.split(".");
  const result = [];
  for (let i = 1; i < 255; i++) {
    result.push(`${parts[0]}.${parts[1]}.${parts[2]}.${i}`);
  }
  return result;
}

async function scanSubnet(baseIP, outputId) {
  const resultsEl = document.getElementById(outputId);
  const ipList = generateSubnetIPs(baseIP);

  for (let i = 0; i < ipList.length; i += batchSize) {
    const batch = ipList.slice(i, i + batchSize);
    await Promise.all(
      batch.map(async (ip) => {
        for (const port of scanPorts) {
          await scanPortWithImgHost(ip, port);

          const li = document.createElement("li");
          li.textContent = `${ip}:${port}`;
          li.style.color = "gray";

          resultsEl.appendChild(li);
        }
      })
    );

    await new Promise((r) => setTimeout(r, delayBetweenBatches));
  }
}

window.addEventListener("DOMContentLoaded", () => {
  getLocalIPs((ips) => {
    if (!ips.length) {
      const li = document.createElement("li");
      li.textContent = "Local IP not found";
      li.style.color = "red";
      document.getElementById("subnet-results").appendChild(li);
      return;
    }

    const baseIP = getSubnetBase(ips[0]);
    scanSubnet(baseIP, "subnet-results");
  });
});
