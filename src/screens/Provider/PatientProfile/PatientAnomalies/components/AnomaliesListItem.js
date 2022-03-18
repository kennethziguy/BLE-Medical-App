import { View, Text, Dimensions } from 'react-native'
import React,{memo, useMemo} from 'react'
import moment from 'moment'
import { ECGUtils } from '../../../../../model/SignalComputation/utils'
import { TouchableOpacity } from 'react-native-gesture-handler'
import { LineChart,Grid } from 'react-native-svg-charts'
import { scale } from 'react-native-size-matters'

export default function GridItem({itemProps,props}) {
    const dateArray = itemProps.time.split(' ')
    const dateMinArray = dateArray[1].split(':')
    const itemDate =  moment(`${dateArray[0]} ${dateMinArray[0]}:${dateMinArray[1]}:${dateMinArray[2]}`).format('MMMM Do YYYY, h:mm:ss a')
    const labeledAnomaly = useMemo(()=>{
      // console.log('itemProps.pvc_pred.indexOf("PVC")',itemProps.pvc_pred)
        const type = getLabelTypeIndex([...itemProps.pvc_pred])
        return retrieveLabelValues([...itemProps.signal],type)
      },[itemProps])

      const generateColor = () => {
        const colors = ['#F2668B','#025E73','#011F26','#026873','#03A688','#593E25','#F2C12E','#024959']
      const min = 0;
      const max = colors.length - 1
      const random = Math.floor(Math.random() * (max - min + 1) ) + min
        return colors[random];
      };
      
     function retrieveLabelValues(arr = [],index){
       let start = 436 * index;
       let end = (436 * (index + 1 ) ) - 1;

      const result = arr.slice(start,end)
       return  result
     }
     function getLabelTypeIndex(arr = []){
       if(arr.includes('PVC')){
        return arr.indexOf('PVC')
       }
        else if(arr.includes('AFIB')){
          return arr.indexOf('AFIB')
        }
        return arr.indexOf('Normal')
     }
      function Item(){
          return (
            <TouchableOpacity onPress={()=>{
                props.navigation.navigate('FocusAnomalyScreen',{
                    anamoly:itemProps
                })
            }} style={{paddingTop:scale(10),paddingBottom:scale(10),width:'100%'}}>
                 <View style={{height:scale(140),backgroundColor:`${generateColor()}`}}>
   
                 <LineChart
                     style={{ height: '100%',borderWidth:scale(2),paddingLeft:'3%',paddingRight:'3%',borderRadius:scale(5),width: 0.95 * Dimensions.get('screen').width }}
                     data={labeledAnomaly }
                     svg={{ stroke: 'white' }}
                     contentInset={{ top: 20, bottom: 20 }}
                     key={JSON.stringify(itemProps.signal)}
                 >
                 <View style={{margin:'1%'}}>
                     <Text style={{color:'white',fontWeight:'bold',fontSize:scale(12)}}>{itemProps.rhythm}</Text>
   
                 </View>
                 </LineChart>
                 <Text numberOfLines={1} allowFontScaling={true} style={{color:'white',fontWeight:'bold',fontSize:scale(12),textAlign:'center'}}>{itemDate}</Text>
   
             </View>
            </TouchableOpacity>
          )
      }

      const MemoItem =  memo( Item )

  return (
       <MemoItem/> 
  )
}