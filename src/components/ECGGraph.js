import React,{useEffect,useState,useRef} from 'react';
import {BLESignalProcessingBridge, BLESignalProcessingBridgeConstants} from '../model/SignalComputation/BLESignalProcessingBridge'
import {View,Text,} from 'react-native';
import { PinchGestureHandler,State } from 'react-native-gesture-handler';
import {connect} from 'react-redux';
import { LineChart } from 'react-native-svg-charts'
import Animated from 'react-native-reanimated';
import { scale } from 'react-native-size-matters';
import { chooseSignalComputation } from '../redux/actions/SignalComputation/actions';
import { store } from '../redux';
import { BLELongBackgroundTask } from '../model/BLEUtils/BackgroundSensorDataReader';
import { WindowDiscreteWaveletNoiseRemoval } from '../model/SignalComputation/WindowProcessing/WindowDiscreteWaveletNoiseRemoval';
import { CartoonyWindowDiscreteWavelet } from '../model/SignalComputation/WindowProcessing/CartoonyWindowDiscreteWavelet';

  //reset the streaming buffer
  // const ECGSignalBridge = store.getState().signalCompuationReducer.ECGSignalComputationBridge;

  //reset the streaming buffer
  // const ecgStreamingBufferEvent = ()=>{
  //   ECGSignalBridge.resetStreamedECGSignal()
  // }
  //  BLESignalProcessingBridge.BLESignalProcessingEvent.on(BLESignalProcessingBridge.RESET_STREAMING,ecgStreamingBufferEvent);

function ECGGraph(props){
  //Variables
  const graphRef = useRef();
   // States
   const [graphData,setGraphData] = useState([]);
   const [scaleGraph,setScaleGraph] = useState(new Animated.Value(1))
  //  const [raw_signal_Listener,setSignalListener] = useState(BLELongBackgroundTask.BLEemitter);

    //Hooks
      useEffect(() => {
        
        const raw_signal_callback = (emittedData)=>{
        
            updateUI(emittedData.raw_signal)
          
        }
        
       
        
        const subscribeFocus = props.navigation.addListener("focus",()=>{
          //Listen for ECG data
            // raw_signal_Listener.on(BLELongBackgroundTask.ECG_MONITORING,raw_signal_callback)

         })
        const unsubscribeBlur = props.navigation.addListener("blur",()=>{
          //Stop listening for ecg data
            // raw_signal_Listener.removeListener(BLELongBackgroundTask.ECG_MONITORING,raw_signal_callback)
         })
    
         
         //reset the streaming buffer
       
      
    
        return ()=>{
          unsubscribeBlur,
          subscribeFocus
        };
      }, [props.navigation]);
     
        function updateUI(){
    
          let signalType = store.getState().signalCompuationReducer.signalType
            const tempData = [];  
            if(BLESignalProcessingBridgeConstants.RAW_SIGNAL === signalType){
             
              ECGSignalBridge.displayStreamedECGData(BLESignalProcessingBridgeConstants.RAW_SIGNAL).forEach(ele=>{
                tempData.push(ele);
              })

            }else if (BLESignalProcessingBridgeConstants.CARTOONY === signalType){
            CartoonyWindowDiscreteWavelet.getWindowCartoony().forEach(ele=>{
                  tempData.push(ele);
                })
            }else if(BLESignalProcessingBridgeConstants.SMOOTHING === signalType){
              ECGSignalBridge.displayStreamedECGData(BLESignalProcessingBridgeConstants.SMOOTHING).forEach(ele=>{
                tempData.push(ele);
              })
            }else if(BLESignalProcessingBridgeConstants.BASELINE === signalType){
              ECGSignalBridge.displayStreamedECGData(BLESignalProcessingBridgeConstants.BASELINE).forEach(ele=>{
                tempData.push(ele);
              })
            }else if(BLESignalProcessingBridgeConstants.WAVELETS === signalType){
              
              WindowDiscreteWaveletNoiseRemoval.getWindowDiscreteWaveletResult().forEach(ele=>{
                tempData.push(ele);
              })
            } 

              setGraphData(tempData);
           }

      


    return(
        <View style={{flex:1}} key={1}>
            <View style={{flex:2}} key={2}>
            <PinchGestureHandler key={3}>
               <Animated.View  key={4} style={{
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
                <Text  key={5} style={[
                    {color:"white",textAlign:"center",justifyContent:"center",height:scale(20),marginTop:"10%"},
                    {transform: [{ rotate: '-90deg'}]}
                ]}>mVolts</Text>
                    <LineChart
                        ref={graphRef}
                        style={{ flex:5,height: "100%",alignSelf:"center", backgroundColor: 'black',borderLeftWidth:scale(2),borderBottomWidth:scale(2),borderColor:"grey"}}
                        data={graphData}
                        svg={{ 
                            stroke: '#8DC9AA' ,
                            scale:0,
                            
                        }}
                        
                        contentInset={{ top: scale(20), bottom: scale(20) }} />
                
                   
                </Animated.View>
               </PinchGestureHandler>
               <Text key={6} style={{color:"white",textAlign:"right",marginRight:scale(30),alignSelf:"center"}}>Time(ms)</Text>
            </View>
             
           
        </View>
       
    )


}
const mapStateToProps = state =>({
  signalType:state.signalCompuationReducer.signalType,
  newECGRecording:state.signalCompuationReducer.newECGRecording,
})
export default connect(mapStateToProps,{
  chooseSignalComputation})(ECGGraph);