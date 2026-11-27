// Manually verified survey snapshots; keyed to the released observation period.
export const consensus={
 'cpi:2026-10:coreMom':{value:0.2,source:'CME / 11 月 6 日预告',url:'https://www.youtube.com/watch?v=SAaMViHKWws'},
 'pce:2026-10:coreMom':{value:0.3,source:'Trading Economics',url:'https://tradingeconomics.com/united-states/core-pce-price-index-mom'},
 'pce:2026-10:core':{value:3.2,source:'Sigmanomics',url:'https://sigmanomics.com/us/core-pce-price-index-yoy'},
 'jobs:2026-10:payrolls':{value:65,source:'Reuters 调查',url:'https://www.investing.com/news/economy-news/us-nonfarm-payrolls-preview-5006475'},
 'jobs:2026-10:unemployment':{value:4.2,source:'Reuters 调查',url:'https://www.investing.com/news/economy-news/us-nonfarm-payrolls-preview-5006475'},
 'jobs:2026-10:wages':{value:2.9,source:'Reuters 调查',url:'https://www.investing.com/news/economy-news/us-nonfarm-payrolls-preview-5006475'}
};
export const published=(x,n)=>Number.isFinite(x)?Number(x.toFixed(n)):NaN;
