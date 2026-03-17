export async function generateFireManual(fireType: string, location: string) {
  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        fireType,
        location,
        locale: "ko-KR",
      }),
    });

    if (!response.ok) {
      throw new Error(`api_error_${response.status}`);
    }

    const json = await response.json();
    return String(json.message || "");
  } catch (error) {
    console.error("Manual API Error:", error);
    return "매뉴얼을 생성하는 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.";
  }
}
