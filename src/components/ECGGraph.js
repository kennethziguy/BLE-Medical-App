import React,{useEffect,useState} from 'react';
import {convertBinaryToInt} from '../model/BLEUtils/BinaryToInt';
import { Chart, VerticalAxis, HorizontalAxis, Line } from 'react-native-responsive-linechart'
import {BLESignalProcessingBridge} from '../model/SignalComputation/BLESignalProcessingBridge'
import {View,Text,FlatList} from 'react-native';
import { PinchGestureHandler, TouchableOpacity,State } from 'react-native-gesture-handler';
import {connect} from 'react-redux';
import { setConnectedDevice} from '../redux/actions/DeviceActions/actions';
import { LineChart } from 'react-native-svg-charts'
import { BLELongBackgroundTask } from '../model/BLEUtils/BLELongBackgroundReading';
import Animated from 'react-native-reanimated';
import { scale } from 'react-native-size-matters';
import Reactotron from 'reactotron-react-native'
const bleSignalBridge = new BLESignalProcessingBridge();
  //reset the streaming buffer
  const ecgStreamingBufferEvent = ()=>{
    bleSignalBridge.resetStreamedECGSignal()
    Reactotron.log("Empty buffer:" + bleSignalBridge.getStreamedECGSignal().length)

    console.tron.display({
      name:"Empty Streaming Buffer",
      important:true,
      preview:'bleSignalBridge',
      value:JSON.stringify(bleSignalBridge.getStreamedECGSignal())
      
    })
  }
   BLESignalProcessingBridge.BLESignalProcessingEvent.on(BLESignalProcessingBridge.RESET_STREAMING,ecgStreamingBufferEvent)

var filterPos = 0; 

function ECGGraph(props){
  //Signal constants and variables
  const DEFAULT = "Raw Signal";
  const HIGHPASS = "Baseline";
  const SMOOTHING = "Smoothing";
  const BASELINE_SMOOTHING = "Baseline & Smoothing"
   // States
   const [graphData,setGraphData] = useState([]);
   const [connectedDevice,setDevice] = useState(props.connectedDevice);
   const [raw_signal_Listener,setSignalListener] = useState(BLELongBackgroundTask.BLEemitter);
   const [filters,setFilters] = useState([
    DEFAULT,
    HIGHPASS,
    SMOOTHING,
    BASELINE_SMOOTHING
   ])
   const [scaleGraph,setScaleGraph] = useState(new Animated.Value(1))
   
 
    //Hooks
      useEffect(() => {
        
        const raw_signal_callback = (emittedData)=>{
            updateUI(emittedData.raw_signal)
        }
        
       
       
        const subscribeFocus = props.navigation.addListener("focus",()=>{
            raw_signal_Listener.on(BLELongBackgroundTask.ECG_MONITORING,raw_signal_callback)

         })
        const unsubscribeBlur = props.navigation.addListener("blur",()=>{
            raw_signal_Listener.removeListener(BLELongBackgroundTask.ECG_MONITORING,raw_signal_callback)
         })
    
         
         //reset the streaming buffer
         const ecgStreamingBufferEvent = ()=>{
          bleSignalBridge.resetStreamedECGSignal()
          console.tron.display({
            name:"Empty Streaming Buffer",
            important:true,
            preview:'bleSignalBridge',
            value:JSON.stringify(bleSignalBridge.getStreamedECGSignal())
            
          })
          Reactotron.log("Empty buffer:" + bleSignalBridge.getStreamedECGSignal())
        }
         BLESignalProcessingBridge.BLESignalProcessingEvent.on(BLESignalProcessingBridge.RESET_STREAMING,ecgStreamingBufferEvent)
      
    
        return ()=>{
          unsubscribeBlur,
          subscribeFocus
        };
      }, [props.navigation]);
     
    


     
      
      filterPos = props.selectedFilter;
     
        function updateUI(raw_signal){
          
         
                const tempData = [];  
                 
                bleSignalBridge.streamThreeSecondsOfECGSignal(raw_signal);
          // console.log("filters[selectedFilter].name",filters[selectedFilter].name)
                if(filters[filterPos] === DEFAULT){
                  // console.log("raw",selectedFilter)
                  bleSignalBridge.getStreamedECGSignal().forEach(ele=>{
                    tempData.push(ele);
                  })
                }else if (filters[filterPos] === HIGHPASS){
                  // console.log("highpass")
                  bleSignalBridge.get_streamed_butterworth_highpass_filtered_ecg_signal().forEach(ele=>{
                    tempData.push(ele);
                  })
                }else if(filters[filterPos] === SMOOTHING){
                  bleSignalBridge.get_streamed_SG_smoothed_ecg_signal().forEach(ele=>{
                    tempData.push(ele);
                  })
                }
               
                setGraphData(tempData);
            
                
           }

      

          
      
    return(
        <View style={{flex:1}}>
            <View style={{flex:2}}>
            <PinchGestureHandler>
               <Animated.View style={{
                 flexDirection:"row",
                 flex:1,
                 transform:[{scale:scaleGraph}]}}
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
                      Animated.spring(scaleGraph, {
                        toValue: 1,
                        useNativeDriver: true
                      }).start()
                    }
                }}
                >
                <Text style={[
                    {color:"white",textAlign:"center",justifyContent:"center",height:scale(20),marginTop:"10%"},
                    {transform: [{ rotate: '-90deg'}]}
                ]}>mVolts</Text>
                    <LineChart

                        style={{ flex:5,height: "100%",alignSelf:"center", backgroundColor: 'black',borderLeftWidth:scale(2),borderBottomWidth:scale(2),borderColor:"grey"}}
                        data={graphData}
                        svg={{ 
                            stroke: '#8DC9AA' ,
                            scale:0,
                            
                        }}
                        
                        contentInset={{ top: scale(20), bottom: scale(20) }} />
                
                   
                </Animated.View>
               </PinchGestureHandler>
               <Text style={{color:"white",textAlign:"right",marginRight:scale(30),alignSelf:"center"}}>Time(ms)</Text>
            </View>
             
           
        </View>
       
    )


}
const mapStateToProps = state =>({
    connectedDevice: state.devicesObject.connectedDevice,
  })
export default connect(mapStateToProps,{setConnectedDevice})(ECGGraph);