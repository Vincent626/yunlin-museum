import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Flame, Crown, Megaphone, Mountain, Waves, Wheat, Zap, RefreshCw, Radio, Lock, X } from 'lucide-react';
import { REALMS, NUT_FAMILY } from '../data/yunlin';
import { adoptServerFaction, chooseFaction, loadFaction, lockFaction } from '../utils/faction';
import { createCheerQueue } from '../utils/cheerQueue';

const ALLIANCE_ORDER = ['yundong', 'yunzhong', 'yunxi'];
const ALLIANCE_ICONS = { yundong: Mountain, yunzhong: Wheat, yunxi: Waves };

export default function RealmBattleArena({ onOpenRealm }) {
  const [faction, setFaction] = useState(loadFaction);
  const [picking, setPicking] = useState(false);
  const [draftRealmId, setDraftRealmId] = useState(null);
  const [battle, setBattle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pendingTaps, setPendingTaps] = useState(0);
  const [pops, setPops] = useState([]);
  const [lockNoticeOpen, setLockNoticeOpen] = useState(false);
  const popIdRef = useRef(0);
  const postCountRef = useRef(0);

  const realmById = useMemo(() => Object.fromEntries(REALMS.map((r) => [r.id, r])), []);
  const nutByRealm = useMemo(() => Object.fromEntries(NUT_FAMILY.map((n) => [n.realmId, n])), []);

  const applyBattle = useCallback((d) => {
    setBattle(d);
    if (!d.myRealmId) return;
    const switched = adoptServerFaction(d);
    setFaction(loadFaction());
    setPicking(false);
    if (switched) setLockNoticeOpen(true);
  }, []);

  const [queue] = useState(() => {
    const q = createCheerQueue({
      send: async ({ realmId, taps }) => {
        postCountRef.current += 1;
        const r = await fetch('/api/realm-battle', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ realmId, delta: taps, taps, sourceLabel: '場外線上應援' })
        });
        if (r.status === 429) {
          return { retryAfterMs: (Number(r.headers.get('retry-after')) || 30) * 1000 };
        }
        return r.ok ? r.json() : null;
      },
      onSettled: (d) => {
        if (d?.ok) applyBattle(d);
      },
      onChange: () => setPendingTaps(q.pending(loadFaction().realmId))
    });
    return q;
  });

  const fetchBattle = useCallback(async () => {
    setFaction(loadFaction()); // picks up a midnight reset or a lock from claiming a bus stop
    if (queue.busy()) return;
    const postsBefore = postCountRef.current;
    try {
      const r = await fetch('/api/realm-battle', { cache: 'no-store' });
      const d = r.ok ? await r.json() : null;
      // A cheer sent meanwhile makes this answer older than what is on screen.
      if (d?.ok && postsBefore === postCountRef.current) applyBattle(d);
    } catch {
      // ignore network error
    } finally {
      setLoading(false);
    }
  }, [queue, applyBattle]);

  useEffect(() => {
    fetchBattle();
    const timer = window.setInterval(fetchBattle, 12000);
    return () => {
      window.clearInterval(timer);
      queue.flush();
    };
  }, [fetchBattle, queue]);

  const myRealmId = faction.realmId;
  const showPicker = !myRealmId || picking;

  const handleChangeFaction = () => {
    const current = loadFaction();
    setFaction(current);
    if (current.locked) {
      setLockNoticeOpen(true);
      return;
    }
    setDraftRealmId(current.realmId);
    setPicking(true);
  };

  const handleConfirmFaction = () => {
    if (!draftRealmId) return;
    setFaction(chooseFaction(draftRealmId));
    setPicking(false);
  };

  const leaderboard = battle?.leaderboard || REALMS.map((r, i) => ({
    realmId: r.id,
    score: 0,
    cheersCount: 0,
    rank: i + 1,
    underdogBonus: i >= 3
  }));

  const myEntry = leaderboard.find((e) => e.realmId === myRealmId);
  const isUnderdog = Boolean(myEntry?.underdogBonus);
  const pendingPts = pendingTaps * (isUnderdog ? 2 : 1);
  const topScore = Math.max(1, leaderboard[0]?.score || 1);
  const myRealm = realmById[myRealmId];
  const myNut = nutByRealm[myRealmId];

  const handleCheerTap = () => {
    const current = lockFaction();
    setFaction(current);
    queue.add(current.realmId);

    const id = ++popIdRef.current;
    const offsetX = Math.round((Math.random() - 0.5) * 90);
    setPops((prev) => [...prev.slice(-6), { id, boosted: isUnderdog, x: offsetX }]);
    window.setTimeout(() => {
      setPops((prev) => prev.filter((p) => p.id !== id));
    }, 750);
  };

  return (
    <section id="battle-arena" className="mx-auto max-w-6xl px-5 pb-7">
      <div className="rounded-3xl bg-gradient-to-br from-[#FFFDF7] via-white to-[#F2F9F7] border border-[#DCE5E3] shadow-sm overflow-hidden">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 bg-gradient-to-r from-[#085A53] to-[#0D7A6E] text-white">
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/15 shrink-0">
              <Flame className="h-5 w-5 text-[#FBBF24]" />
            </span>
            <div>
              <h2 className="text-base sm:text-lg font-black leading-tight flex flex-wrap items-center gap-2">
                <span>雲東・雲中・雲西｜線上應援戰況台</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#B33A2B] px-2 py-0.5 text-[10px] font-black text-white whitespace-nowrap shrink-0">
                  <Radio className="h-3 w-3 animate-pulse shrink-0" /> 場外直播中
                </span>
              </h2>
              <p className="text-[11px] text-emerald-100/85">
                文化維持六境、應援分成三隊！外縣市也能連點應援，六境第 4～6 名自動開啟「×2 逆襲加倍」
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="rounded-full bg-black/25 px-3 py-1 text-xs font-extrabold text-[#FFD79A]">
              今日全服總熱度：{((battle?.totalScore || 0) + pendingPts).toLocaleString()}
            </span>
            <button
              type="button"
              onClick={fetchBattle}
              className="grid h-8 w-8 place-items-center rounded-full bg-white/15 hover:bg-white/25 transition cursor-pointer"
              title="刷新戰況"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Top 3-Alliance GVG Standings Strip */}
        {(() => {
          const defaultAlliances = [
            { id: 'yundong', name: '雲東隊', subtitle: '山林・老城（6 鄉鎮）', realms: ['yun', 'lin'], score: 0, rank: 1 },
            { id: 'yunzhong', name: '雲中隊', subtitle: '高鐵・平原・溪畔（7 鄉鎮）', realms: ['tian', 'xi'], score: 0, rank: 2 },
            { id: 'yunxi', name: '雲西隊', subtitle: '海口・媽祖香路（7 鄉鎮）', realms: ['hai', 'miao'], score: 0, rank: 3 }
          ];
          // Cards keep their place; only the rank and score change.
          const alliances = [...(battle?.alliances?.length ? battle.alliances : defaultAlliances)].sort(
            (a, b) => ALLIANCE_ORDER.indexOf(a.id) - ALLIANCE_ORDER.indexOf(b.id)
          );
          return (
            <div className="px-5 pt-4 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {alliances.map((a) => {
                const isMyAlliance = a.realms.includes(myRealmId);
                const total = a.score + (isMyAlliance ? pendingPts : 0);
                const AllianceIcon = ALLIANCE_ICONS[a.id];
                return (
                  <div
                    key={a.id}
                    className={`rounded-2xl border px-3.5 py-2.5 flex items-center justify-between gap-2 ${
                      isMyAlliance
                        ? 'bg-[#FFF8E7] border-[#E79A2E]'
                        : 'bg-white border-[#DCE5E3]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="inline-flex items-center gap-1 text-xs font-black text-[#16201F]">
                          {a.score > 0 &&
                            (a.rank === 1 ? (
                              <Crown className="h-3.5 w-3.5 text-[#E79A2E]" aria-label="第 1 名" />
                            ) : (
                              `#${a.rank}`
                            ))}
                          {AllianceIcon && <AllianceIcon className="h-3.5 w-3.5 text-[#085A53]" aria-hidden="true" />}
                          {a.name}
                        </span>
                      </div>
                      <div className="text-[10px] font-semibold text-[#5A6B69] truncate">
                        {a.subtitle}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <div className="flex -space-x-2">
                        {a.realms.map((rid) => {
                          const nut = nutByRealm[rid];
                          return nut ? (
                            <img
                              key={rid}
                              src={nut.img}
                              alt={nut.name}
                              className="h-7 w-7 rounded-full bg-[#F5F9F8] border border-white object-contain"
                            />
                          ) : null;
                        })}
                      </div>
                      <span className="text-xs font-black text-[#085A53] tabular-nums">
                        {total.toLocaleString()}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })()}

        {/* Main Grid: Left Live Standings, Right Tap-to-Cheer Arena */}
        <div className="p-5 grid grid-cols-1 lg:grid-cols-[1.25fr_0.95fr] gap-5 items-center">
          {/* Left: Live 6-Realm Standings */}
          <div className="space-y-2.5">
            {leaderboard.map((item) => {
              const r = realmById[item.realmId];
              const nut = nutByRealm[item.realmId];
              if (!r) return null;
              const isMine = item.realmId === myRealmId;
              const displayScore = item.score + (isMine ? pendingPts : 0);
              const pct = Math.max(6, Math.round((displayScore / Math.max(1, topScore)) * 100));

              return (
                <div
                  key={item.realmId}
                  className={`w-full text-left rounded-2xl border p-2.5 ${
                    isMine
                      ? 'bg-[#FFF9EB] border-[#E79A2E] shadow-xs'
                      : 'bg-white border-[#E4ECEA]'
                  }`}
                >
                  <div className="flex items-start sm:items-center justify-between gap-2 mb-1.5">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 min-w-0">
                      <span
                        className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-black ${
                          item.rank === 1
                            ? 'bg-[#F59E0B] text-white'
                            : item.rank <= 3
                            ? 'bg-[#E9F3F1] text-[#085A53]'
                            : 'bg-[#F3F4F6] text-[#5A6B69]'
                        }`}
                      >
                        {item.rank === 1 ? <Crown className="h-3.5 w-3.5" /> : item.rank}
                      </span>
                      {nut && (
                        <img
                          src={nut.img}
                          alt={nut.name}
                          className="h-7 w-7 object-contain shrink-0"
                        />
                      )}
                      <span className="text-xs sm:text-sm font-black text-[#16201F] truncate">
                        {r.name}
                      </span>
                      {item.underdogBonus && (
                        <span className="rounded-full bg-[#FEE2E2] px-2 py-0.5 text-[10px] font-black text-[#B33A2B] shrink-0">
                          ×2 逆襲中
                        </span>
                      )}
                      {isMine && (
                        <span className="rounded-full bg-[#085A53] px-2 py-0.5 text-[10px] font-black text-white shrink-0">
                          我方陣營
                        </span>
                      )}
                    </div>
                    <span className="text-xs font-black text-[#16201F] tabular-nums shrink-0">
                      {displayScore.toLocaleString()} 分
                    </span>
                  </div>

                  <div className="h-2 w-full rounded-full bg-[#EEF3F1] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${displayScore === 0 ? 4 : pct}%`,
                        backgroundColor: r.color || '#085A53'
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right: Tap-to-Cheer Console */}
          <div className="rounded-2xl bg-[#F5F9F8] border border-[#DCE5E3] p-5 flex flex-col items-center text-center space-y-3.5">
            {showPicker ? (
              <div className="w-full space-y-3">
                <div className="text-base font-black text-[#085A53]">
                  {myRealmId ? '更換支持陣營' : '先選擇你要支持的陣營'}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2" role="radiogroup" aria-label="選擇支持陣營">
                  {REALMS.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      role="radio"
                      aria-checked={draftRealmId === r.id}
                      onClick={() => setDraftRealmId(r.id)}
                      className={`flex items-center gap-2 rounded-xl border px-2.5 py-2 text-left transition cursor-pointer ${
                        draftRealmId === r.id
                          ? 'bg-[#FFF9EB] border-[#E79A2E]'
                          : 'bg-white border-[#DCE5E3] hover:border-[#085A53]'
                      }`}
                    >
                      <img src={nutByRealm[r.id]?.img} alt="" className="h-8 w-8 object-contain shrink-0" />
                      <span className="min-w-0">
                        <span className="block text-xs font-black text-[#16201F]">{r.char}境</span>
                        <span className="block text-[10px] font-semibold text-[#5A6B69]">{nutByRealm[r.id]?.name}</span>
                      </span>
                    </button>
                  ))}
                </div>
                <p className="text-[11px] font-semibold text-[#5A6B69]">
                  應援或領取站牌補給後，當天就不能更換，隔天 00:00 重置。
                </p>
                <div className="flex gap-2">
                  {myRealmId && (
                    <button
                      type="button"
                      onClick={() => setPicking(false)}
                      className="rounded-xl border border-[#DCE5E3] bg-white px-4 py-2.5 text-xs font-bold text-[#4A5E5B] cursor-pointer"
                    >
                      取消
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleConfirmFaction}
                    disabled={!draftRealmId}
                    className="flex-1 rounded-xl bg-[#085A53] px-4 py-2.5 text-sm font-black text-white disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
                  >
                    {draftRealmId ? `確認支持${realmById[draftRealmId].char}境` : '請先點選一個陣營'}
                  </button>
                </div>
              </div>
            ) : (
              <>
            <div className="flex items-center gap-2">
              <img src={myNut.img} alt={myNut.name} className="h-14 w-14 object-contain drop-shadow-sm" />
              <div className="text-left">
                <div className="text-[11px] font-extrabold text-[#5A6B69]">
                  目前支持陣營（第 {myEntry?.rank || '-'} 名{faction.locked ? '・今日已鎖定' : ''}）
                </div>
                <div className="text-base font-black text-[#085A53]">
                  {myRealm.name}・{myNut.name}
                </div>
              </div>
            </div>

            <div className="relative w-full flex justify-center pt-1">
              {pops.map((p) => (
                <span
                  key={p.id}
                  className="pointer-events-none absolute -top-6 text-sm font-black text-[#D97706] animate-bounce"
                  style={{ transform: `translateX(${p.x}px)` }}
                >
                  {p.boosted && <Flame className="inline h-4 w-4 mr-0.5 align-[-3px]" aria-hidden="true" />}
                  {p.boosted ? '+2' : '+1'}
                </span>
              ))}

              <button
                type="button"
                onClick={handleCheerTap}
                className={`w-full max-w-xs inline-flex items-center justify-center gap-2 rounded-2xl px-6 py-4 text-base font-black text-white shadow-md active:scale-95 transition cursor-pointer ${
                  isUnderdog
                    ? 'bg-gradient-to-r from-[#D97706] to-[#EA580C] hover:brightness-105'
                    : 'bg-gradient-to-r from-[#085A53] to-[#12703C] hover:brightness-105'
                }`}
              >
                {isUnderdog ? <Flame className="h-5 w-5 text-[#FEF08A]" /> : <Zap className="h-5 w-5 text-[#FEF08A]" />}
                {isUnderdog ? '連點逆襲應援（每次 +2）' : '連點線上應援（每次 +1）'}
              </button>
            </div>

            <button
              type="button"
              onClick={() => onOpenRealm?.(myRealmId)}
              className="text-xs font-extrabold text-[#085A53] hover:underline cursor-pointer"
            >
              順便去逛「{myRealm.name}」線上任務 <ArrowRight className="inline h-3.5 w-3.5 align-[-2px]" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleChangeFaction}
              className="text-[11px] font-bold text-[#5A6B69] hover:underline cursor-pointer"
            >
              更換陣營
            </button>
              </>
            )}

            {/* Live Cheering Feed */}
            <div className="w-full rounded-xl bg-white border border-[#E4ECEA] px-3 py-2 text-left text-[11px] text-[#4A5E5B] space-y-1">
              <div className="font-black text-[#085A53]"><Megaphone className="inline h-3.5 w-3.5 mr-1 align-[-2px]" aria-hidden="true" />即時場外應援動態</div>
              {(battle?.feed || []).length > 0 ? (
                <div className="space-y-0.5 max-h-20 overflow-y-auto">
                  {battle.feed.slice(0, 3).map((f) => (
                    <div key={f.id} className="truncate">
                      • {f.source_label}為{' '}
                      <strong className="text-[#16201F]">
                        {realmById[f.realm_id]?.name || f.realm_id}
                      </strong>{' '}
                      送出 <span className="font-black text-[#D97706]">+{f.points}</span> 應援
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-[#889996]">快點擊上方按鈕，送出今天第一波場外應援！</div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Custom MsgBox for Daily Faction Lock */}
      {lockNoticeOpen && myRealm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
          onClick={() => setLockNoticeOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="今日陣營已鎖定"
        >
          <div
            className="relative w-full max-w-sm rounded-3xl bg-[#FDFBF5] border border-[#DCE5E3] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 bg-gradient-to-r from-[#085A53] to-[#0D7A6E] text-white">
              <div className="flex items-center gap-2">
                <Lock className="h-4 w-4 text-[#FBBF24]" />
                <h3 className="font-bold text-sm">陣營鎖定提醒</h3>
              </div>
              <button
                type="button"
                onClick={() => setLockNoticeOpen(false)}
                className="h-7 w-7 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center transition cursor-pointer"
                aria-label="關閉"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5 text-center space-y-3.5">
              <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-[#FEF5E6] text-[#D97706]">
                <Lock className="h-6 w-6" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-black text-[#16201F]">
                  今日已鎖定「{myRealm.name}」出戰
                </p>
                <p className="text-xs font-semibold text-[#5A6B69] leading-relaxed">
                  為防止跳槽刷分，每日開戰後不可更換陣營；明日 <strong className="text-[#085A53]">00:00</strong> 重置後即可重新選擇支持陣營！
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLockNoticeOpen(false)}
                className="w-full rounded-xl bg-[#085A53] hover:bg-[#053F3A] py-2.5 text-xs font-black text-white shadow-sm transition cursor-pointer"
              >
                我知道了，繼續為本陣營應援
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
