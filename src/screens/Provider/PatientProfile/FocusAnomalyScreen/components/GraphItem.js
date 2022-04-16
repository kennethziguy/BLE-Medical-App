import { View, Text, Dimensions} from 'react-native'
import React, { useCallback,useState,useEffect,useRef } from 'react'
import { LineChart,XAxis } from 'react-native-svg-charts'
import CustomGrid from './CustomGrid'
import { BLESignalProcessingBridge } from '../../../../../model/SignalComputation/BLESignalProcessingBridge'
import { scale } from 'react-native-size-matters'
import { mean, range } from 'mathjs'

const {height,width} = Dimensions.get('screen');

export default function GraphItem({data,index,dataLength,scrollToIndex,FlatListRef,hasHeight,stroke}) {

  const {label,signal,rhythm} = data;
  const [labelRange,setLabelRange] = useState([])
  const chartRef = useRef()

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

    return result
  },[data])

  if(label === true && FlatListRef.current){
    FlatListRef.current.scrollToIndex({
      index:index,
      animated:true,
    })
  }
  const processSignal  = useCallback((signal = [])=>{
        
    return BLESignalProcessingBridge.getInstance().displayECGData(signal,333.333)

  },[data])

  const verticalHeight = height/dataLength

    const GaphItemCallback = useCallback(()=>{
      return(
        <View style={{flex:1}}>
           
        <LineChart
          ref={chartRef}
                 style={[{ alignSelf:"center",width:hasHeight?verticalHeight:(height*2.5)/dataLength,height:'90%',alignSelf:"center",borderBottomWidth:scale(2),borderColor:"white",backgroundColor:'white'},index === 0?{
                  borderLeftWidth:scale(2),
                 }:{}]}
                 data={ processSignal(signal) }
                 
                 svg={{ 
                     strokeOpacity:2,
                     stroke: '#001542',//label?'#ED3102':'#8DC9AA',
                     strokeWidth:scale(1.5),
                   scaleX:scale(0.8),
                   scaleY:scale(0.6),
                   translateY:scale(30)

                    

                     
                 }}
                 animate={false}
                 animationDuration={1000}
               >
                 <CustomGrid  belowChart={true}/>
                 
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
    },[data])
  return (
   <GaphItemCallback/>
  )
}