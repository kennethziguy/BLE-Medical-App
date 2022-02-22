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
import { ECGMedicalDataStreamerClass } from '../model/MedicalDataStreamer/index';
import { SocketHelperSingleton } from '../model/MedicalDataStreamer/SocketHelper';

  //reset the streaming buffer


  const ECGSignalBridge = store.getState().signalCompuationReducer.ECGSignalComputationBridge;
function ProviderLiveECGGraph(props){
  //Variables
  const graphRef = useRef();
   // States
   const [graphData,setGraphData] = useState([]);
   const [scaleGraph,setScaleGraph] = useState(new Animated.Value(1))

    //Hooks
      useEffect(() => {
        const userSocket =  SocketHelperSingleton.getServerSocketSingleton();
        if(userSocket instanceof ECGMedicalDataStreamerClass){
            userSocket.getStreamedECGDataFromCloud((data)=>{
                updateUI(data)
              })
        }else{
            props.navigation.goBack()
        }
      
       
      
    
        return ()=>{
        
        };
      }, [props.navigation]);
     
        function updateUI(patientStreamedData){

            let signalType = store.getState().signalCompuationReducer.signalType
            const tempData = [];  
            if(BLESignalProcessingBridgeConstants.RAW_SIGNAL === signalType){
             const {raw_ecg} = patientStreamedData
             raw_ecg.forEach(ele=>{
                tempData.push(ele);
              })

              // graphRef.current.setNativeProps({
              //   data:ECGSignalBridge.displayStreamedECGData(BLESignalProcessingBridgeConstants.RAW_SIGNAL)
              // })
            }else if (BLESignalProcessingBridgeConstants.CARTOONY === signalType){
              const {cartoony_ecg} = patientStreamedData

              cartoony_ecg.forEach(ele=>{
                tempData.push(ele);
              })
            }else if(BLESignalProcessingBridgeConstants.SMOOTHING === signalType){
              const {raw_ecg} = patientStreamedData;
              BLESignalProcessingBridge.getInstance().movingAverageSmoothingWithData(raw_ecg).forEach(ele=>{
                tempData.push(ele);
              })
            }else if(BLESignalProcessingBridgeConstants.BASELINE === signalType){
              const {raw_ecg} = patientStreamedData;
              BLESignalProcessingBridge.getInstance().removingBaselineWanderWithData(raw_ecg).forEach(ele=>{
                tempData.push(ele);
              })
            }else if(BLESignalProcessingBridgeConstants.WAVELETS === signalType){
              const {window_wavelet} = patientStreamedData;
              BLESignalProcessingBridge.getInstance().removingBaselineWanderWithData(window_wavelet).forEach(ele=>{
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
  chooseSignalComputation})(ProviderLiveECGGraph);