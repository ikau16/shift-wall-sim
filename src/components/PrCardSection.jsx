import './PrCardSection.css'

const PR_ITEMS = [
  {
    id: 'cast-portal',
    category: '単発バイト',
    title: '壁までの残り枠で、スキマ時間に単発バイト',
    description:
      'シフトを増やしにくい月や、あと少しだけ稼ぎたいときに。履歴書不要・1日だけの案件から探せます。',
    buttonLabel: '単発バイトを見てみる',
    href: '#pending-cast-portal',
    imageSrc: '',
    pixelSrc: '',
    active: false, // 承認されたら true に変更
    showWhen: 'hasRoom',
  },
  {
    id: 'offerbox',
    category: '就活',
    title: 'バイトを減らした時間を、就活の準備に回す',
    description:
      'プロフィールを登録しておくだけで企業からオファーが届く就活アプリ。早めの対策に。',
    buttonLabel: 'OfferBoxを無料で試す',
    href: '#pending-offerbox',
    imageSrc: '',
    pixelSrc: '',
    active: false, // 承認されたら true に変更
    showWhen: 'nearWall',
  },
  {
    id: 'rakuten',
    category: '食費の節約',
    title: 'シフトを抑えた月の自炊・食費を1食111円でラクにする',
    description:
      'アイリスオーヤマ公式「低温製法米のおいしいごはん」180g×40食セット。レンジで温めるだけで、ひとり暮らしのストックにも便利です。',
    priceNote: '4,440円（2026/12/22時点・感想1,711件）',
    buttonLabel: '楽天市場で見てみる',
    href: 'https://rpx.a8.net/svt/ejp?a8mat=4BIWS9+555TWY+2HOM+BWGDT&rakuten=y&a8ejpredirect=https%3A%2F%2Fhb.afl.rakuten.co.jp%2Fhgc%2Fg00t3zt4.2bo11644.g00t3zt4.2bo123e9%2Fa26122205202_4BIWS9_555TWY_2HOM_BWGDT%3Fpc%3Dhttps%253A%252F%252Fitem.rakuten.co.jp%252Firisplaza-r%252F1901913%252F%26m%3Dhttp%253A%252F%252Fm.rakuten.co.jp%252Firisplaza-r%252Fi%252F10000903%252F%26rafcid%3Dwsc_i_is_a9f492a7-8ef9-40e2-ab89-4bc43a1ee283',
    imageSrc:
      'https://thumbnail.image.rakuten.co.jp/@0_mall/irisplaza-r/cabinet/web12/1901913_rank261202.jpg?_ex=128x128',
    pixelSrc: 'https://www15.a8.net/0.gif?a8mat=4BIWS9+555TWY+2HOM+BWGDT',
    active: true,
    showWhen: 'always',
  },
]

export function PrCardSection({ remainingAmount = 0 }) {
  const status = remainingAmount <= 50000 ? 'nearWall' : 'hasRoom'

  const visibleItems = PR_ITEMS.filter((item) => {
    if (!item.active) return false
    return item.showWhen === 'always' || item.showWhen === status
  })

  if (visibleItems.length === 0) return null

  return (
    <section className="pr-section" aria-label="おすすめサービス（PR）">
      <div className="pr-section-header">
        <span className="pr-badge">PR</span>
        <span className="pr-section-caption">
          シミュレーション結果にあわせたおすすめ
        </span>
      </div>

      <div className="pr-card-grid">
        {visibleItems.map((item) => (
          <a
            key={item.id}
            href={item.href}
            target="_blank"
            rel="nofollow noopener noreferrer sponsored"
            className={`pr-card ${item.imageSrc ? 'pr-card--with-image' : ''}`}
          >
            {item.imageSrc && (
              <div className="pr-card-thumb">
                <img
                  src={item.imageSrc}
                  alt={item.title}
                  width="112"
                  height="112"
                  loading="lazy"
                />
              </div>
            )}

            <div className="pr-card-body">
              <div className="pr-card-meta">
                <span className="pr-card-category">{item.category}</span>
              </div>
              <h3 className="pr-card-title">{item.title}</h3>
              <p className="pr-card-description">{item.description}</p>
              {item.priceNote && (
                <p className="pr-card-price">{item.priceNote}</p>
              )}
              <span className="pr-card-button">{item.buttonLabel} →</span>
            </div>

            {item.pixelSrc && (
              <img
                src={item.pixelSrc}
                width="1"
                height="1"
                alt=""
                className="pr-pixel"
              />
            )}
          </a>
        ))}
      </div>
    </section>
  )
}