import { View, Text, Dimensions} from 'react-native'
import React, { useCallback,useState,useEffect } from 'react'
import { LineChart,XAxis } from 'react-native-svg-charts'
import CustomGrid from './CustomGrid'
import { BLESignalProcessingBridge } from '../../../../../model/SignalComputation/BLESignalProcessingBridge'
import { scale } from 'react-native-size-matters'
import { mean, range } from 'mathjs'

const {height,width} = Dimensions.get('screen');

export default function GraphItem({data,index,dataLength}) {

  const {label,signal,rhythm} = data;
  const [labelRange,setLabelRange] = useState([])

  useEffect(()=>{
    // const range = get_pvc_pred_ranges(signal,pvc_pred)
    setLabelRange(getGraphLabel(signal,rhythm)) 

  },[data])
  const getGraphLabel =   useCallback(function getGraphLabel(signal = [],rhythm ){
    let result = []
    for(let i = 0;i < signal.length;++i){
        const middlePoint = Math.ceil(mean([signal.length - 1,0]))
          if(i === 0 || i === signal.length - 1){

              result.push('|')
            }else if( middlePoint === i ) {

              result.push(label === true?rhythm:'Normal');
          }else {
            result.push(null)
          }

        

    }

    console.log('result',result)
    return result
  },[data])

  const get_pvc_pred_ranges = useCallback( function get_pvc_pred_ranges(list = [],predictions = []){

    const numberOfPointsPerLabels = Math.ceil(list.length/predictions.length)
    let min = 0;
    let max = numberOfPointsPerLabels - 1;
    const result = [];
     for(let i=0; i < predictions.length; i++){
          result.push({
            min:min,
            max:max,
            prediction: predictions[i]
          })
          min = max + 1;
          max = min + numberOfPointsPerLabels
      }
        return result;
    },[data])

  console.log(`index:${index} ,dataLength: ${dataLength},signal: ${signal.length}`)

  const processSignal  = useCallback((signal = [])=>{
        
    return BLESignalProcessingBridge.getInstance().displayECGData(signal,333.333)

  },[data])
  return (
    <View style={{flex:1}}>
           
    <LineChart
             style={[{ alignSelf:"center",width:(height*2.5)/dataLength,height:'90%',alignSelf:"center",borderBottomWidth:scale(2),borderColor:"white",},index === 0?{
              borderLeftWidth:scale(2),
             }:{}]}
             data={ processSignal(signal) }
             
             svg={{ 
                 scale:0,
                 strokeOpacity:10,
                 stroke: label?'#ED3102':'#8DC9AA',
                 
             }}
             animate={false}
             animationDuration={1000}
             numberOfTicks={50}
           >
             <CustomGrid />
             
      </LineChart>
      <XAxis
                    style={{ marginHorizontal: scale(-10) }}
                    data={labelRange}
                    formatLabel={(value, index) => {

                     return labelRange[value]
                    }}
                    
                    contentInset={{ left: scale(12), right: scale(0) }}
                    svg={{ fontSize: scale(12), fill: label?'#ED3102':'#8DC9AA',fillOpacity:1,fontWeight:'700' }}

                />
        
    </View>
  )
}