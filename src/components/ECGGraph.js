import React,{useEffect,useState} from 'react';
import {BLESignalProcessingBridge, BLESignalProcessingBridgeConstants} from '../model/SignalComputation/BLESignalProcessingBridge'
import {View,Text,} from 'react-native';
import { PinchGestureHandler,State } from 'react-native-gesture-handler';
import {connect} from 'react-redux';
import { LineChart } from 'react-native-svg-charts'
import Animated from 'react-native-reanimated';
import { scale } from 'react-native-size-matters';
import { chooseSignalComputation, hasRecordedNewECGData } from '../redux/actions/SignalComputation/actions';
import { store } from '../redux';

  //reset the streaming buffer
  const ECGSignalBridge = store.getState().signalCompuationReducer.ECGSignalComputationBridge;


function ECGGraph(props){
  //Variables

   // States
   const [graphData,setGraphData] = useState([]);
   const [scaleGraph,setScaleGraph] = useState(new Animated.Value(1))

    //Hooks
      useEffect(() => {
        updateUI()
        
      }, [props.newECGRecording]);
     
        function updateUI(){
    
          let signalType = store.getState().signalCompuationReducer.signalType
            const tempData = [];  
            if(BLESignalProcessingBridgeConstants.RAW_SIGNAL === signalType){
             
              ECGSignalBridge.displayStreamedECGData(BLESignalProcessingBridgeConstants.RAW_SIGNAL).forEach(ele=>{
                tempData.push(ele);
              })
            }else if (BLESignalProcessingBridgeConstants.CARTOONY === signalType){
             ECGSignalBridge.displayStreamedECGData(BLESignalProcessingBridgeConstants.CARTOONY).forEach(ele=>{
                tempData.push(ele);
              })
            }else if(BLESignalProcessingBridgeConstants.SMOOTHING === signalType){
              ECGSignalBridge.displayStreamedECGData(BLESignalProcessingBridgeConstants.SMOOTHING).forEach(ele=>{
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
  signalType:state.signalCompuationReducer.signalType,
  newECGRecording:state.signalCompuationReducer.newECGRecording,
})
export default connect(mapStateToProps,{
  chooseSignalComputation,
  hasRecordedNewECGData})(ECGGraph);