/* Read-more links for every lesson: encyclopedia entries, the classic papers, regulator and exchange documentation, and data. */
(function(){
const W=(t,p)=>[t,'https://en.wikipedia.org/wiki/'+p,'Wikipedia'];
const I=(t,p)=>[t,'https://www.investopedia.com/terms/'+p,'Investopedia'];
const FR=(t,s)=>[t,'https://fred.stlouisfed.org/series/'+s,'FRED · St. Louis Fed data'];
const BS=['The Pricing of Options and Corporate Liabilities (1973)','https://www.jstor.org/stable/1831029','Black & Scholes · Journal of Political Economy'];
const GM=['Bid, ask and transaction prices in a specialist market with heterogeneously informed traders (1985)','https://doi.org/10.1016/0304-405X(85)90044-3','Glosten & Milgrom · Journal of Financial Economics'];
const KY=['Continuous Auctions and Insider Trading (1985)','https://www.jstor.org/stable/1913210','Albert Kyle · Econometrica'];
const BTC=['Bitcoin: A Peer-to-Peer Electronic Cash System (2008)','https://bitcoin.org/bitcoin.pdf','Satoshi Nakamoto'];
const UNI=['Uniswap v2 Core whitepaper (2020)','https://uniswap.org/whitepaper.pdf','Adams, Zinsmeister & Robinson'];
const FB=['Flash Boys 2.0: Frontrunning, Transaction Reordering, and Consensus Instability (2019)','https://arxiv.org/abs/1904.05234','Daian et al. · arXiv'];
const HAN=['Logarithmic Market Scoring Rules for Modular Combinatorial Information Aggregation (2002)','https://mason.gmu.edu/~rhanson/mktscore.pdf','Robin Hanson · George Mason University'];
const WZ=['Prediction Markets (2004)','https://www.aeaweb.org/articles?id=10.1257/0895330041371321','Wolfers & Zitzewitz · Journal of Economic Perspectives'];
const SECBTC=['Statement on the approval of spot bitcoin exchange-traded products (Jan 2024)','https://www.sec.gov/news/statement/gensler-statement-spot-bitcoin-011023','U.S. SEC'];
ML.src={
 'market-cap':[I('Market capitalization','m/marketcapitalization.asp'),W('Market capitalization','Market_capitalization'),W('Enterprise value','Enterprise_value'),W('Public float','Public_float')],
 'bid-ask':[I('Bid-ask spread','b/bid-askspread.asp'),W('Bid–ask spread','Bid%E2%80%93ask_spread'),W('Market liquidity','Market_liquidity'),GM],
 'order-book':[W('Order book','Order_book'),W('Order (exchange): limit and market orders','Order_(exchange)'),I('Slippage','s/slippage.asp'),KY],
 'market-maker':[I('Market maker','m/marketmaker.asp'),W('Market maker','Market_maker'),GM,W('Adverse selection','Adverse_selection')],
 'short-selling':[I('Short selling','s/shortselling.asp'),W('Short (finance)','Short_(finance)'),W('Short squeeze','Short_squeeze'),W('GameStop short squeeze (2021)','GameStop_short_squeeze')],
 'dark-pool':[I('Dark pool','d/dark-pool.asp'),W('Dark pool','Dark_pool'),W('Alternative trading system','Alternative_trading_system'),W('Block trade','Block_trade')],
 'etf':[I('Exchange-traded fund (ETF)','e/etf.asp'),W('Exchange-traded fund','Exchange-traded_fund'),W('Net asset value','Net_asset_value'),W('Arbitrage: how authorized participants keep price near NAV','Arbitrage')],
 'calls-puts':[I('Call option','c/calloption.asp'),I('Put option','p/putoption.asp'),W('Option (finance)','Option_(finance)'),W('Moneyness','Moneyness')],
 'greeks':[W('Greeks (finance)','Greeks_(finance)'),BS,W('Black–Scholes model','Black%E2%80%93Scholes_model'),W('Delta neutral','Delta_neutral')],
 'implied-vol':[I('Implied volatility (IV)','i/iv.asp'),W('Implied volatility','Implied_volatility'),W('VIX','VIX'),FR('CBOE Volatility Index (VIX), daily','VIXCLS')],
 'zero-dte':[W('Option (finance): expiration','Option_(finance)'),W('Gamma scalping / delta hedging','Delta_neutral'),W('Theta (time decay)','Greeks_(finance)'),W('Cboe Global Markets','Cboe_Global_Markets')],
 'gamma-squeeze':[W('GameStop short squeeze (2021)','GameStop_short_squeeze'),W('Delta neutral (dealer hedging)','Delta_neutral'),W('Greeks: gamma','Greeks_(finance)'),W('Short squeeze','Short_squeeze')],
 'covered-call':[I('Covered call','c/coveredcall.asp'),I('Protective put','p/protective-put.asp'),W('Covered call','Covered_call'),W('Collar (finance)','Collar_(finance)')],
 'vol-surface':[W('Volatility smile','Volatility_smile'),W('Implied volatility','Implied_volatility'),W('Black Monday (1987)','Black_Monday_(1987)'),BS],
 'futures':[I('Futures contract','f/futures.asp'),W('Futures contract','Futures_contract'),W('Clearing house (finance)','Clearing_house_(finance)'),W('Hedge (finance)','Hedge_(finance)')],
 'margin-leverage':[I('Margin','m/margin.asp'),W('Margin (finance)','Margin_(finance)'),W('Margin call','Margin_call'),W('Leverage (finance)','Leverage_(finance)')],
 'contango':[I('Contango','c/contango.asp'),I('Backwardation','b/backwardation.asp'),W('Contango','Contango'),W('Convenience yield','Convenience_yield')],
 'open-interest':[I('Open interest','o/openinterest.asp'),W('Open interest','Open_interest'),W('Volume (finance)','Volume_(finance)')],
 'yield-curve':[I('Yield curve','y/yieldcurve.asp'),W('Yield curve','Yield_curve'),FR('10-year minus 2-year Treasury spread','T10Y2Y'),FR('10-year Treasury yield','DGS10')],
 'duration':[I('Duration','d/duration.asp'),I('Convexity','c/convexity.asp'),W('Bond duration','Bond_duration'),W('Bond convexity','Bond_convexity')],
 'basis-trade':[W('Basis trading','Basis_trading'),W('Repurchase agreement (repo)','Repurchase_agreement'),W('Cash and carry','Carry_(investment)'),W('Bitcoin','Bitcoin')],
 'bitcoin-etf':[BTC,W('Bitcoin','Bitcoin'),W('Proof of work','Proof_of_work'),SECBTC],
 'perps':[W('Perpetual futures','Perpetual_futures'),W('Futures contract','Futures_contract'),W('Liquidation (margin)','Margin_call')],
 'defi':[W('Decentralized finance','Decentralized_finance'),W('Smart contract','Smart_contract'),W('Collateral (finance)','Collateral_(finance)')],
 'amm':[UNI,W('Constant function market maker','Constant_function_market_maker'),W('Uniswap','Uniswap'),W('Decentralized exchange','Decentralized_exchange')],
 'stablecoins':[W('Stablecoin','Stablecoin'),W('USD Coin','USD_Coin'),W('Collapse of Silicon Valley Bank','Collapse_of_Silicon_Valley_Bank'),W('Terra (blockchain)','Terra_(blockchain)')],
 'on-chain':[BTC,W('Blockchain analysis','Blockchain_analysis'),W('Bitcoin network','Bitcoin_network')],
 'mev':[FB,W('Front running','Front_running'),W('Ethereum','Ethereum'),W('Payment for order flow','Payment_for_order_flow')],
 'prediction-market':[WZ,W('Prediction market','Prediction_market'),W('Kalshi','Kalshi'),W('Polymarket','Polymarket')],
 'binary-contracts':[W('Binary option','Binary_option'),W('Expected value','Expected_value'),WZ],
 'implied-prob':[W('Odds','Odds'),W('Mathematics of bookmaking','Mathematics_of_bookmaking'),W('Calibration (statistics)','Calibration_(statistics)'),WZ],
 'wisdom-crowd':[W('Wisdom of the crowd','Wisdom_of_the_crowd'),['Vox Populi (1907)','https://www.nature.com/articles/075450a0','Francis Galton · Nature'],W('The Use of Knowledge in Society (Hayek, 1945)','The_Use_of_Knowledge_in_Society'),W('Efficient-market hypothesis','Efficient-market_hypothesis')],
 'clob-lmsr':[HAN,W('Scoring rule','Scoring_rule'),W('Order book','Order_book'),WZ],
 'oracle':[W('Blockchain oracle','Blockchain_oracle'),W('Smart contract','Smart_contract'),W('Prediction market','Prediction_market')],
 'liquidity-vacuum':[['Findings Regarding the Market Events of May 6, 2010','https://www.sec.gov/news/studies/2010/marketevents-report.pdf','SEC & CFTC staff report'],W('2010 flash crash','2010_flash_crash'),W('Trading curb (circuit breakers, LULD)','Trading_curb'),W('Market liquidity','Market_liquidity')],
 'sqrt-impact':[W('Market impact','Market_impact'),['The Square-Root Impact Law Also Holds for Option Markets (2016)','https://arxiv.org/abs/1602.03043','Tóth et al. · arXiv'],I('Slippage','s/slippage.asp')],
 'temp-perm-impact':[W('Market impact','Market_impact'),['Optimal Execution of Portfolio Transactions (2000)','https://doi.org/10.21314/JOR.2001.041','Almgren & Chriss · Journal of Risk'],W('Market liquidity: resiliency','Market_liquidity')],
 'kyle-lambda':[KY,W('Market microstructure','Market_microstructure'),['Illiquidity and stock returns (2002)','https://doi.org/10.1016/S1386-4181(01)00024-6','Yakov Amihud · Journal of Financial Markets'],GM],
 'order-flow-imbalance':[['The Price Impact of Order Book Events (2014)','https://arxiv.org/abs/1011.6402','Cont, Kukanov & Stoikov · arXiv / Journal of Financial Econometrics'],W('Order book','Order_book'),W('High-frequency trading','High-frequency_trading')],
 'execution-algos':[['Optimal Execution of Portfolio Transactions (2000)','https://doi.org/10.21314/JOR.2001.041','Almgren & Chriss · Journal of Risk'],W('Volume-weighted average price','Volume-weighted_average_price'),W('Time-weighted average price','Time-weighted_average_price'),W('Implementation shortfall','Implementation_shortfall')],
 'hidden-liquidity':[W('Iceberg orders (Dark pool article)','Iceberg_order'),W('Spoofing (finance)','Spoofing_(finance)'),W('Navinder Singh Sarao','Navinder_Singh_Sarao'),W('Layering (finance)','Layering_(finance)')],
 'event-arb':[W('Arbitrage','Arbitrage'),W('Binary option (digital option)','Binary_option'),W('Risk-neutral measure','Risk-neutral_measure'),WZ]
};
})();
