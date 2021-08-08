import React,{useEffect,useState} from 'react';
import { Chart, VerticalAxis, HorizontalAxis, Line } from 'react-native-responsive-linechart'
import {BLESignalProcessingBridge, BLESignalProcessingBridgeConstants} from '../model/SignalComputation/BLESignalProcessingBridge'
import {View,Text,FlatList} from 'react-native';
import { PinchGestureHandler, TouchableOpacity,State } from 'react-native-gesture-handler';
import {connect} from 'react-redux';
import { setConnectedDevice} from '../redux/actions/DeviceActions/actions';
import { LineChart } from 'react-native-svg-charts'
import { BLELongBackgroundTask } from '../model/BLEUtils/BLELongBackgroundReading';
import Animated from 'react-native-reanimated';
import { scale } from 'react-native-size-matters';
import { LockOrientationInLandscape } from '../screens/ScreenOrientations';
import { chooseSignalComputation } from '../redux/actions/SignalComputation/actions';
import { store } from '../redux';
  //reset the streaming buffer
  const bleSignalBridge = new BLESignalProcessingBridge()
  const ecgStreamingBufferEvent = ()=>{
    bleSignalBridge.resetStreamedECGSignal()
  }
   BLESignalProcessingBridge.BLESignalProcessingEvent.on(BLESignalProcessingBridge.RESET_STREAMING,ecgStreamingBufferEvent)

function ECGGraph(props){

   // States
   const [graphData,setGraphData] = useState([]);
  //  const [connectedDevice,setDevice] = useState(props.connectedDevice);
   const [raw_signal_Listener,setSignalListener] = useState(BLELongBackgroundTask.BLEemitter);
   const [scaleGraph,setScaleGraph] = useState(new Animated.Value(1))
   
    //Hooks
      useEffect(() => {
        
        const raw_signal_callback = (emittedData)=>{
        
            updateUI(emittedData.raw_signal)
          
        }
        
       
        
        const subscribeFocus = props.navigation.addListener("focus",()=>{
          //Listen for ECG data
            raw_signal_Listener.on(BLELongBackgroundTask.ECG_MONITORING,raw_signal_callback)

         })
        const unsubscribeBlur = props.navigation.addListener("blur",()=>{
          //Stop listening for ecg data
            raw_signal_Listener.removeListener(BLELongBackgroundTask.ECG_MONITORING,raw_signal_callback)
         })
    
         
         //reset the streaming buffer
       
      
    
        return ()=>{
          unsubscribeBlur,
          subscribeFocus
        };
      }, [props.navigation]);
     
     

     
      

        function updateUI(raw_signal){
    
          let signalType = store.getState().signalCompuationReducer.signalType
            const tempData = [];  
            
            bleSignalBridge.streamThreeSecondsOfECGSignal(raw_signal);
            if(BLESignalProcessingBridgeConstants.RAW_SIGNAL === signalType){
             
              bleSignalBridge.displayStreamedECGData(BLESignalProcessingBridgeConstants.RAW_SIGNAL).forEach(ele=>{
                tempData.push(ele);
              })
            }else if (BLESignalProcessingBridgeConstants.CARTOONY === signalType){
              bleSignalBridge.displayStreamedECGData(BLESignalProcessingBridgeConstants.CARTOONY).forEach(ele=>{
                tempData.push(ele);
              })
            }else if(BLESignalProcessingBridgeConstants.SMOOTHING === signalType){
              bleSignalBridge.displayStreamedECGData(BLESignalProcessingBridgeConstants.SMOOTHING).forEach(ele=>{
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
  signalType:state.signalCompuationReducer.signalType
})
export default connect(mapStateToProps,{chooseSignalComputation})(ECGGraph);