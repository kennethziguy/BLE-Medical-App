import { View, Text,Animated,Dimensions,InteractionManager } from 'react-native'
import React, { useState,useEffect, memo, useMemo, useCallback } from 'react'
import { G, Line,Svg,Polyline,LinearGradient,Defs,Stop,Circle,Rect } from 'react-native-svg'
import { PinchGestureHandler } from 'react-native-gesture-handler'
import { LineChart,Path } from 'react-native-svg-charts'
import { scale } from 'react-native-size-matters'
import CustomGrid from '../../screens/Provider/PatientProfile/FocusAnomalyScreen/components/CustomGrid'
import * as ScreenOrientation from 'expo-screen-orientation'
import * as FocusAnomalyMethods from './controller'
import { chooseSignalComputation } from '../../redux/actions/SignalComputation/actions'
import { BLESignalProcessingBridge } from '../../model/SignalComputation/BLESignalProcessingBridge'
import { connect } from 'react-redux'
import { Slider } from 'react-native-elements';

function ECGPaperScale({anomalySegementList,firstAnomalySegment}){
    const [scaleGraph,setScaleGraph] = useState(new Animated.Value(1))
    const [displayData,setDisplayData] = useState(defineGraphWidth())

    useEffect(()=>{
        const unsubscribe = ScreenOrientation.addOrientationChangeListener(()=>{
            const graphWidth = defineGraphWidth()

            setDisplayData(graphWidth)
    
        })
       
        return ()=>unsubscribe.remove()
    },[anomalySegementList,firstAnomalySegment])
    
    
    function defineGraphWidth(){
        const {height,width} = Dimensions.get('window');

        let result;
        if(height > width){
            result =  width * 1.2
        }else{
            result = width
        }

        return result
    }
    
    function  Gradient() {
        const [labelData,setLabeledData] = useState([])

        useEffect(()=>{
           
            InteractionManager.runAfterInteractions(()=>{
             
                const gradientList =  FocusAnomalyMethods.extractGradientPercentages(anomalySegementList)
                setLabeledData(gradientList)            })
               
            
        },[])
     
       return(
        <Defs key={'gradient'}>
            <LinearGradient id={'gradient'} x1={'0'} y1={'0%'} x2={'100%'} y2={'0%'}>
        
            { labelData.length > 0?labelData:<></>}

        </LinearGradient>

    </Defs>
       )
    }
 
    
    const GraphScaleMemo = useCallback(()=>{
        const [graphScale,setGraphScale] = useState(0.1)
      
        return(
            <View style={{  justifyContent: 'center',position:'absolute',width:'70%',height:'7%',top:'83%',alignSelf:'center', }}>
            <Text style={{color:'#EFDD8D',width:'25%',textAlign:'center',fontSize:scale(12),fontWeight:'900',paddingTop:scale(1.5)}}>{Math.round(graphScale * 10)}x</Text>

            <Slider
            value={graphScale}
            step={0.1}
            minimumValue={0.1}
            style={{position:'absolute',width:'60%',height:'5%',top:'83%',alignSelf:'center',padding:scale(2)}}
            onValueChange={(value) => {
                console.log(value)
               if(value > 0){
                setGraphScale(value )
                setDisplayData(defineGraphWidth() * Math.round((graphScale * 10)))
               }

            }}
            thumbStyle={{ height: scale(20), width: scale(20), backgroundColor: '#BF4904' }}
            thumbProps={{
              Component: Animated.Image,
              source: require('../../assets/icons/button.png'),
            }}
          />

          </View>
        )
    },[])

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
               data={FocusAnomalyMethods.displayFilteredData(anomalySegementList !== undefined?anomalySegementList:firstAnomalySegment,anomalySegementList)}
               
               svg={{ 
                   strokeOpacity:1,
                   stroke: anomalySegementList !== undefined?`url(#gradient)`:'#FA141D',
                   strokeWidth:scale(2),
                   scaleX:scale(0.84),
                   scaleY:scale(0.6),
                   translateY:scale(30),
                   
   
                   
               }}
               numberOfTicks={20}
               animate={true}
               animationDuration={1000}
               >
               <CustomGrid  belowChart={true}/>
               <Gradient />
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
              <Graph />
          </View>
          
           
           <Text style={{color:"white",textAlign:"center",flex:1,justifyContent:"flex-end"}}>Time(ms)</Text>
                <GraphScaleMemo/>
      </View>
    )
  }
  
  const mapStateToProps = state =>({
    signalType:state.signalCompuationReducer.signalType

})

export default connect(mapStateToProps,{
    chooseSignalComputation
})(ECGPaperScale)
