import { BLESignalProcessingBridge } from "../../model/SignalComputation/BLESignalProcessingBridge"
import { G, Line,Svg,Polyline,LinearGradient,Defs,Stop } from 'react-native-svg'
import React from 'react'

/**
 * 
 * @param {Array} anomalySegnmentList contains a list where each item
 *  is label according to an anomaly type i.e PVC,AFIIB,NORMAL
 * 
 * @returns {Array} an array of every data points
 */
export function extractEveryDataPoints(anomalySegnmentList = []){
    let result = []
    for(let i = 0; i < anomalySegnmentList.length;i++){
        const {signal=[]} = anomalySegnmentList[i]

        result.push(...signal)
    }
   return result
}

/**
 * 
 * @param {*} anomalySegementList 
 * @returns a processed array of values to display depending on chosen filter
 */
export  function displayFilteredData(list = [],hasAnomalyLabels){
    if(hasAnomalyLabels){
        const signal = extractEveryDataPoints(list)
        return BLESignalProcessingBridge.getInstance().displayECGData(signal,333.333)
     
    }else{
        return BLESignalProcessingBridge.getInstance().displayECGData(list,333.333)

    }
}

export async function extractGradientPercentages(anomalySegementList = []){
  const total =   extractEveryDataPoints(anomalySegementList).length
    let result = [];
    let percentageStart = 0
    let  percentageEnd = 0
    for(let i = 0; i < anomalySegementList.length;i++){
        const {signal=[],label=false} = anomalySegementList[i]
        const percentage = (signal.length/total) * 100

        percentageEnd  = percentageEnd + percentage
        
            result.push(
                <Stop offset={`${percentageStart}%`} stopColor={`${label?'#FA141D':'#072040'}`}/>
            )
            result.push(
                <Stop offset={`${percentageEnd}%`} stopColor={`${label?'#FA141D':'#072040'}`}/>
            )
           
        percentageStart = percentage + percentageStart

    }

   return result
}