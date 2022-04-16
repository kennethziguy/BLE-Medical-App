import { View, Text,Animated,Dimensions } from 'react-native'
import React, { useState,useEffect } from 'react'
import { G, Line,Svg,Polyline,LinearGradient,Defs,Stop } from 'react-native-svg'
import { PinchGestureHandler } from 'react-native-gesture-handler'
import { LineChart,Path } from 'react-native-svg-charts'
import { scale } from 'react-native-size-matters'
import CustomGrid from '../../screens/Provider/PatientProfile/FocusAnomalyScreen/components/CustomGrid'
import * as ScreenOrientation from 'expo-screen-orientation'

export default function ECGPaperScale({data}){
    const [scaleGraph,setScaleGraph] = useState(new Animated.Value(1))
    const [displayData,setDisplayData] = useState(defineGraphWidth())

    useEffect(()=>{
        const unsubscribe = ScreenOrientation.addOrientationChangeListener((data)=>{
            const graphWidth = defineGraphWidth()

            setDisplayData(graphWidth)
    
        })
       
        return ()=>unsubscribe.remove()
    },[data])
  
    
    function defineGraphWidth(){
        const {height,width} = Dimensions.get('window');

        let result;
        if(height > width){
            result =  width * 1.5
        }else{
            result = width 
        }

        return result
    }
    
    const Gradient = () => (
        <Defs key={'gradient'}>
            <LinearGradient id={'gradient'} x1={'0'} y1={'0%'} x2={'100%'} y2={'0%'}>
                <Stop offset={'0%'}  stopColor={'#02733E'}/>
                <Stop offset={'33%'} stopColor={'#02733E'}/>
                <Stop offset={'34%'} stopColor={'red'}/>
                <Stop offset={'67%'} stopColor={'red'}/>
                <Stop offset={'68%'}  stopColor={'#02733E'}/>
                <Stop offset={'100%'} stopColor={'#02733E'}/>


            </LinearGradient>
         
        </Defs>
    )

  

    function Graph(){


        return(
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
   console.log(event)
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
<View style={{flexDirection:"row",height:'90%'}}>
       
       <LineChart
               style={{ alignSelf:"center",width:displayData,alignSelf:"center",borderColor:"white",backgroundColor:'white'}}
               data={data}
               
               svg={{ 
                   strokeOpacity:1,
                   stroke:  'url(#gradient)',
                   strokeWidth:scale(2),
                   scaleX:scale(0.84),
                   scaleY:scale(0.6),
                   translateY:scale(30),
                   
   
                   
               }}
               numberOfTicks={20}
               animate={false}
               animationDuration={1000}
               >
               <CustomGrid  belowChart={true}/>
               <Gradient/>
           </LineChart>
       </View>
         

           </Animated.ScrollView>
           </PinchGestureHandler>
        )
    }
    return(
      <View style={{flex:1,}}>
          <View style={{flexDirection:'row',height:'92%'}}>
                <Text style={[
                    {color:"white",textAlign:"center",justifyContent:"center",height:scale(20),marginTop:scale(80)},
                    {transform: [{ rotate: '-90deg'}]}
                    
                ]}>mVolts</Text>  
              <Graph/>
          </View>
          
           
           <Text style={{color:"white",textAlign:"center",flex:1,justifyContent:"flex-end"}}>Time(ms)</Text>

      </View>
    )
  }
  