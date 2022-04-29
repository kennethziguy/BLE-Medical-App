import { View, Text,Animated,Dimensions,InteractionManager, Vibration } from 'react-native'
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
import { e } from 'mathjs'

function ECGPaperScale({anomalySegementList,firstAnomalySegment,type}){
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
           const InteractionManagerPromise =  InteractionManager.runAfterInteractions(()=>{
                FocusAnomalyMethods.extractGradientPercentages(anomalySegementList).then((data)=>{
                    setLabeledData(data) 
                })

            })
         
               
            return ()=>InteractionManagerPromise.done()

        },[anomalySegementList,firstAnomalySegment])
     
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
            <View style={{  justifyContent: 'center',position:'absolute',width:'70%',height:'8%',top:'82%',alignSelf:'center',padding:scale(3) }}>
            <Text style={{color:'#EFDD8D',width:'25%',textAlign:'center',fontSize:scale(12),fontWeight:'900',paddingTop:scale(2),marginTop:scale(1)}}>{Math.round(graphScale * 10)}x</Text>

            <Slider
            value={graphScale}
            step={0.1}
            minimumValue={0.1}
            style={{position:'absolute',width:'60%',height:'5%',top:'83%',alignSelf:'center',padding:scale(6)}}
            onValueChange={(value) => {
               if(value > 0){
                setGraphScale(value )
                setDisplayData(defineGraphWidth() * Math.round((graphScale * 10)))
               }

            }}
            thumbStyle={{ height: scale(20), width: scale(20), backgroundColor: '#BFBFBF' }}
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
                   stroke: anomalySegementList === undefined?'#FA141D':"url(#gradient)",
                   strokeWidth:scale(2),
                   scaleX:0.99,
                   scaleY:0.80,
                   translateY:scale(25)
                   
   
                   
               }}
               numberOfTicks={20}
             
               >
               <CustomGrid  belowChart={true}/>
               <Gradient />
               {type?<Text style={{fontWeight:'900',fontSize:scale(12),paddingLeft:scale(10),color:'#FA141D'}}>{type}</Text>:<></>}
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
