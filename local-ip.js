function getLocalIPs(callback) {
  const ips = new Set();

  // создание STUN сервера
  const pc = new RTCPeerConnection({
    iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
  });

  // создание фейкового канала
  pc.createDataChannel("dummy");

  // ICE-кандидаты приходят в onicecandidate.
  pc.onicecandidate = (event) => {
    if (!event.candidate) {
      pc.close();
      return callback([...ips]);
    }

    const match = event.candidate.candidate.match(
      /([0-9]{1,3}(\.[0-9]{1,3}){3})/
    );
    if (match && isLocalIP(match[1])) {
      ips.add(match[1]);
    }
  };

  // запуск сбора ICE кандидатов
  pc.createOffer().then((offer) => pc.setLocalDescription(offer));
}

function isLocalIP(ip) {
  return (
    ip.startsWith("192.168.") ||
    ip.startsWith("10.") ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(ip)
  );
}
