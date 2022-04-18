import { View, Text, Dimensions } from 'react-native'
import React, { useCallback } from 'react'
import { scale } from 'react-native-size-matters'
import { LineChart,Grid } from 'react-native-svg-charts'
import { AppStylesConstant } from '../../../../../AppStyles'

export default function index({labeledAnomalyData,label,stroke,labelColor,height}) {


    const  LabeledChart = useCallback(()=>{
        return(
          <LineChart
          style={{ height: height?height:'100%',paddingLeft:'3%',paddingRight:'3%',width: Dimensions.get('screen').width * 0.95,}}
          data={labeledAnomalyData}
          svg={{ stroke: AppStylesConstant.ECGStroke.AbnormalStroke,strokeWidth:scale(2) }}
          contentInset={{ top: 20, bottom: 20 }}
          key={JSON.stringify(labeledAnomalyData)}
      >
      <View style={{margin:'1%'}}>
        
         <Text style={{color:labelColor?`${labelColor}`:'black',fontWeight:'bold',fontSize:scale(12)}}>{label}</Text>
        

      </View>
      </LineChart>
        )
      },[labeledAnomalyData,label])
  return (
   <LabeledChart/>
  )
}