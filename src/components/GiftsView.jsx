import { useState } from 'react';
import {
  Gift,
  RotateCcw,
  CheckCircle2,
  MapPin,
  PackageCheck,
  ArrowRight,
  Compass,
  Citrus,
  Sprout,
  Droplets,
  Cookie,
  Coffee,
  Utensils,
  Milk,
  Fish,
  Carrot,
  Drum,
  Shell,
  Sparkles
} from 'lucide-react';
import { REALMS, TOWNS_20 } from '../data/yunlin';
import { REALM_ICONS } from '../utils/realmIcons';

const GIFT_ICONS = {
  douliu: Citrus,
  dounan: Sprout,
  huwei: Cookie,
  xiluo: Droplets,
  tuku: Cookie,
  beigang: Droplets,
  gukeng: Coffee,
  dapi: Utensils,
  citong: Sprout,
  linnei: Coffee,
  erlun: Citrus,
  lunbei: Milk,
  mailiao: Sprout,
  dongshi: Carrot,
  baozhong: Drum,
  taixi: Shell,
  yuanchang: Cookie,
  sihu: Sprout,
  kouhu: Fish,
  shuilin: Sparkles
};

export default function GiftsView({ realmsDone, townsDone, vouchers, onRedeemTown, onGoHome, onReset }) {
  const [filter, setFilter] = useState('all');
  const stars = Object.keys(realmsDone).length;
  const townsCount = Object.keys(townsDone).length;
  const redeemedCount = Object.values(vouchers).filter((v) => v.status === 'redeemed').length;
  const list = filter === 'all' ? TOWNS_20 : TOWNS_20.filter((t) => t.realm === filter);

  return (
    <div className="mx-auto max-w-6xl px-5 py-7">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
        <div>
          <h1 className="text-2xl font-black text-[#16201F] flex items-center gap-2">
            <Gift className="h-6 w-6 text-[#E79A2E]" /> 20 件雲林城市禮物與電子兌換券
          </h1>
          <p className="text-sm font-semibold text-[#5A6B69] mt-1">
            堅果證已亮 {stars} / 6 星｜已完成 {townsCount} / 20 鄉鎮任務｜已兌換 {redeemedCount} / 20 件城市禮物
          </p>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE5E3] bg-white px-3.5 py-2 text-xs font-bold text-[#5A6B69] hover:border-[#085A53] hover:text-[#085A53] transition cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" /> 重置本機進度
        </button>
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        <button
          type="button"
          onClick={() => setFilter('all')}
          className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-bold border transition cursor-pointer ${
            filter === 'all' ? 'bg-[#085A53] text-white border-[#085A53]' : 'bg-white text-[#5A6B69] border-[#DCE5E3]'
          }`}
        >
          <Compass className="h-3.5 w-3.5" /> 全部 20 鄉鎮
        </button>
        {REALMS.map((r) => {
          const RIcon = REALM_ICONS[r.id] || Compass;
          return (
            <button
              key={r.id}
              type="button"
              onClick={() => setFilter(r.id)}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-bold border transition cursor-pointer ${
                filter === r.id ? 'bg-[#085A53] text-white border-[#085A53]' : 'bg-white text-[#5A6B69] border-[#DCE5E3]'
              }`}
            >
              <RIcon className="h-3.5 w-3.5" /> {r.char}境
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {list.map((t, idx) => {
          const realm = REALMS.find((r) => r.id === t.realm);
          const RIcon = REALM_ICONS[realm.id] || Compass;
          const GiftIcon = GIFT_ICONS[t.id] || Gift;
          const catalogNo = String(TOWNS_20.findIndex((x) => x.id === t.id) + 1 || idx + 1).padStart(2, '0');
          const unlocked = Boolean(townsDone[t.id]);
          const redeemed = vouchers[t.id]?.status === 'redeemed';
          return (
            <div
              key={t.id}
              className={`min-w-0 group relative rounded-2xl border p-5 bg-white shadow-xs flex flex-col justify-between overflow-hidden ${
                redeemed ? 'border-[#F2D29B] bg-[#FFFDF8]' : 'border-[#E0E8E6]'
              }`}
            >
              <div className="absolute top-0 left-0 right-0 h-1.5" style={{ backgroundColor: realm.color }} />
              <GiftIcon
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-3 -right-3 h-24 w-24 opacity-[0.07] transition-transform group-hover:scale-105"
                style={{ color: realm.color }}
              />
              <div className="relative z-10">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2">
                    <span
                      className="grid h-10 w-10 place-items-center rounded-xl text-white shadow-xs"
                      style={{ backgroundColor: realm.color }}
                    >
                      <GiftIcon className="h-5 w-5" />
                    </span>
                    <div>
                      <div className="text-[10px] font-black tracking-wider text-[#E79A2E]">NO.{catalogNo}</div>
                      <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#5A6B69]">
                        <RIcon className="h-3 w-3" /> {realm.char}境・{t.name}
                      </span>
                    </div>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold ${
                      redeemed
                        ? 'bg-[#FEF5E6] text-[#9A5B06]'
                        : unlocked
                        ? 'bg-[#E9F3F1] text-[#085A53]'
                        : 'bg-[#F5F7F6] text-[#5A6B69]'
                    }`}
                  >
                    {redeemed ? '已兌換' : unlocked ? '可核銷' : '未解鎖'}
                  </span>
                </div>
                <h3 className="text-base font-black text-[#16201F] mb-1">
                  {t.gift}
                </h3>
                <p className="text-xs text-[#5A6B69] italic mb-2">{t.guide}</p>
                <p className="inline-flex items-center gap-1 text-xs font-semibold text-[#5A6B69]">
                  <PackageCheck className="h-3.5 w-3.5 text-[#085A53] shrink-0" />
                  文化徑：{t.trail}（庫存：{t.stock}）
                </p>
                <p className="inline-flex items-start gap-1 text-xs text-[#5A6B69] mt-1">
                  <MapPin className="h-3.5 w-3.5 text-[#E79A2E] shrink-0 mt-0.5" />
                  <span>{t.route}</span>
                </p>
              </div>

              <div className="mt-4">
                {redeemed ? (
                  <div className="inline-flex items-center gap-1 text-xs font-extrabold text-[#085A53]">
                    <CheckCircle2 className="h-4 w-4" /> 已完成線下兌換
                  </div>
                ) : unlocked ? (
                  <button
                    type="button"
                    onClick={() => onRedeemTown(t.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#E79A2E] px-3.5 py-1.5 text-xs font-extrabold text-white hover:bg-[#C97D16] transition cursor-pointer"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> 店員核銷
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onGoHome(realm.id, t.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE5E3] bg-[#F5F7F6] px-3.5 py-1.5 text-xs font-bold text-[#085A53] hover:bg-[#E9F3F1] transition cursor-pointer"
                  >
                    前往 {realm.char}境 解鎖 <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
