(function(root){
  function normalizeRateMoves(dataset){
    const rows=dataset&&dataset.data&&dataset.data.data;
    if(Array.isArray(rows))return rows;
    const legacy=dataset&&dataset.data;
    return Array.isArray(legacy)?legacy:[];
  }
  function formatComparisonPeriod(baseDate,latestDate){
    if(baseDate&&latestDate)return String(baseDate)+" → "+String(latestDate);
    if(latestDate)return "Latest: "+String(latestDate);
    return "Comparison dates unavailable";
  }
  const api={normalizeRateMoves,formatComparisonPeriod};
  if(typeof module!=="undefined"&&module.exports)module.exports=api;
  if(root)root.WLMMarketData=api;
})(typeof window!=="undefined"?window:globalThis);
