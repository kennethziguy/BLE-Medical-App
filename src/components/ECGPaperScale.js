import { View, Text,Animated } from 'react-native'
import React, { useState } from 'react'
import { G, Line } from 'react-native-svg'
import { PinchGestureHandler, State } from 'react-native-gesture-handler'
import { LineChart } from 'react-native-svg-charts'
import { scale } from 'react-native-size-matters'

export default function ECGPaperScale({data,height}) {

    const [scaleGraph,setScaleGraph] = useState(new Animated.Value(1))

    function getIndexGrid(index){
        if(index % 160 === 0){
          return 'EXTRA 1 SECOND'
        }else if(index % 32 === 0 && index % 160 !== 0){

          return 'EXTRA 100 MS'
        }else{
          return 'NONE'
        }
    }
    function CustomGrid ({ x, y, data, ticks }) { 
        return(
          <G>
            
            {// Horizontal grid
            ticks.map((v,tick) =>{
              return tick % 5 === 0?<Line key={tick} x1={'0%'} x2={'200%'} y1={y(v)} y2={y(v)} stroke={'white'} strokeOpacity={0.2} strokeWidth={scale(3)}/>:
              <Line key={tick} x1={'0%'} x2={'200%'} y1={y(v)} y2={y(v)} stroke={'white'} strokeOpacity={0.09} strokeWidth={scale(1)}/>

            }
            )}
            {// Vertical grid
          data.map((v, index) => {
            return getIndexGrid(index) === 'EXTRA 1 SECOND'?<Line key={index} y1={'0%'} y2={'200%'} x1={x(index)} x2={x(index)} stroke={'white'} strokeOpacity={0.2} strokeWidth={scale(3)} />:
            getIndexGrid(index) === 'EXTRA 100 MS'?<Line key={index} y1={'0%'} y2={'200%'} x1={x(index)} x2={x(index)} stroke={'white'} strokeOpacity={0.09} strokeWidth={scale(1)} />:<></>

            })}
        </G>
        )
      }
  return (
    <View style={{flexDirection:"row",flex:1}}>
    <Text style={[
        {color:"white",textAlign:"center",justifyContent:"center",height:scale(30),marginTop:scale(80)},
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
     
    }}
    >
       <Animated.ScrollView 
       horizontal={true}
       pinchGestureEnabled={true}
        showsHorizontalScrollIndicator={true}
        indicatorStyle='white'
        style={{
          transform:[{scale:scaleGraph,
           }],
          
        }}
       >
       <LineChart
                  style={{ alignSelf:"center",width:height * 1.8,borderLeftWidth:scale(2),borderBottomWidth:scale(2),borderColor:"white"}}
                  data={data}
                  svg={{ 
                      stroke: '#8DC9AA',
                      scale:0,
                      
                  }}
                  numberOfTicks={50}
                >
                    <CustomGrid/>
                </LineChart>
                   
       </Animated.ScrollView>
       </PinchGestureHandler>
   </View>
  )
}