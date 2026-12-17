export const TOO_MANY_REQUESTS =
  "짧은 시간에 너무 많이 만들었습니다. 메모는 그대로 있으니 10분 뒤에 다시 눌러 주세요.";

type Options = { limit: number; windowMs: number; maxKeys?: number };

// 같은 곳에서 온 요청을 세어, 정한 시간 안에 limit번을 넘으면 false를 돌려준다.
// 횟수는 서버 메모리에만 두며, 서버가 여러 대로 늘거나 다시 켜지면 따로 센다.
export function createRateLimiter({ limit, windowMs, maxKeys = 10_000 }: Options) {
  const visits = new Map<string, { count: number; startedAt: number }>();

  return function allow(key: string, now = Date.now()): boolean {
    const visit = visits.get(key);
    if (visit !== undefined && now - visit.startedAt < windowMs) {
      if (visit.count >= limit) return false;
      visit.count += 1;
      return true;
    }

    // 지난 기록을 지워 메모리가 계속 늘지 않게 한다.
    if (visits.size >= maxKeys) {
      for (const [oldKey, old] of visits) {
        if (now - old.startedAt >= windowMs) visits.delete(oldKey);
      }
      if (visits.size >= maxKeys) return false;
    }
    visits.set(key, { count: 1, startedAt: now });
    return true;
  };
}
