import { View, Text, Dimensions,Animated } from 'react-native'
import React,{useState} from 'react'
import { PinchGestureHandler } from 'react-native-gesture-handler';
import { LineChart } from 'react-native-svg-charts';
import CustomGrid from '../../screens/Provider/PatientProfile/FocusAnomalyScreen/components/CustomGrid';
import { scale } from 'react-native-size-matters';
import { AppStylesConstant } from '../../screens/AppStyles';

export default function ECGPaperScaleNoLabels({data = []}) {
    const [scaleGraph,setScaleGraph] = useState(new Animated.Value(1));

    const {height} = Dimensions.get("screen");

  return (
    <View style={{flex:1}}>
    <View style={{flexDirection:"row",flex:1}}>
<Text style={[
   {color:"white",textAlign:"center",justifyContent:"center",height:scale(20),marginTop:"5%"},
   {transform: [{ rotate: '-90deg'}]}
  
]}>mVolts</Text>
<PinchGestureHandler
onGestureEvent={Animated.event(
     [
       {
         nativeEvent: { scale: scaleGraph }
       }
     ],
     {
       useNativeDriver: true
     }
   )}
onHandlerStateChange={(event)=>{
 if (event.nativeEvent.oldState === State.ACTIVE) {
     
   }
}}
>
<Animated.ScrollView  
  horizontal={true}
   showsHorizontalScrollIndicator={true}
   indicatorStyle='white'
   style={{
     transform:[{scale:scaleGraph}],
   }}
   >
   <LineChart
           style={{ alignSelf:"center",width:height * 2,borderLeftWidth:scale(2),borderBottomWidth:scale(2),borderColor:"white",backgroundColor:'white'}}
           data={data}
           svg={{ 
               stroke: AppStylesConstant.ECGStroke.NormalStroke ,
               scale:scale(0),
               strokeWidth:scale(2),
               translateY:scale(3)
               
           }}
           numberOfTicks={20}
          >
              <CustomGrid belowChart={true}/>
              </LineChart>
           
</Animated.ScrollView>
</PinchGestureHandler>  

</View>
<Text style={{color:"white",textAlign:"center",marginRight:scale(30),justifyContent:"flex-end"}}>Time(ms)</Text>

</View>
  )
}