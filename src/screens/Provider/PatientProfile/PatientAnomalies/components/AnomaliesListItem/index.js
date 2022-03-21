import { View, Text, Dimensions } from 'react-native'
import React,{memo, useCallback, useEffect, useMemo, useState} from 'react'
import moment from 'moment'
import { ECGUtils } from '../../../../../../model/SignalComputation/utils'
import { TouchableOpacity } from 'react-native-gesture-handler'
import { LineChart,Grid } from 'react-native-svg-charts'
import { scale } from 'react-native-size-matters'
import { AnomalyItemData } from './AnomalyItemData'

export default function GridItem({itemProps,props,selectedFilter}) {
  const [itemData,setItemData] = useState(new AnomalyItemData(itemProps))

    const labeledAnomaly = useMemo(()=>{
        return itemData.getFirstLabeledData()
      },[itemProps])

      

      const generateColor = () => {
        const colors = ['#F2668B','#025E73','#011F26','#026873','#03A688','#593E25','#F2C12E','#024959']
      const min = 0;
      const max = colors.length - 1
      const random = Math.floor(Math.random() * (max - min + 1) ) + min
        return colors[random];
      };
    
      
  
   
      function Item(){
          return (
            <TouchableOpacity onPress={()=>{
                props.navigation.navigate('FocusAnomalyScreen',{
                    anamoly:itemProps,
                    AnomalyItemData:itemData.getAllDataPoints()
                })
            }} style={{paddingTop:scale(10),paddingBottom:scale(10),width:'100%'}}>
                 <View style={{height:scale(140),backgroundColor:`${generateColor()}`}}>
   
                 <LineChart
                     style={{ height: '100%',borderWidth:scale(2),paddingLeft:'3%',paddingRight:'3%',borderRadius:scale(5),width: 0.95 * Dimensions.get('screen').width }}
                     data={labeledAnomaly}
                     svg={{ stroke: 'white' }}
                     contentInset={{ top: 20, bottom: 20 }}
                     key={JSON.stringify(itemProps.signal)}
                 >
                 <View style={{margin:'1%'}}>
                   
                    <Text style={{color:'white',fontWeight:'bold',fontSize:scale(12)}}>{itemData.getLabel()}</Text>
                   
                     
   
                 </View>
                 </LineChart>
                 <Text numberOfLines={1} allowFontScaling={true} style={{color:'white',fontWeight:'bold',paddingLeft:scale(10),fontSize:scale(12),textAlign:'left'}}>{itemData.getLabelTime()}</Text>
   
             </View>
            </TouchableOpacity>
          )
      }


  return (
       <Item/> 
  )
}