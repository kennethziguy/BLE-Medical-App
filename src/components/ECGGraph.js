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

 

function ECGGraph(props){
  //Variables
   // States
   const [graphData,setGraphData] = useState([]);
   const [scaleGraph,setScaleGraph] = useState(new Animated.Value(1))

    //Hooks
      useEffect(() => {
      
        const subscribeFocus = props.navigation.addListener("focus",()=>{
          //Listen for ECG data
          BLESignalProcessingBridge.getInstance().addObserver(this)

         })
        const unsubscribeBlur = props.navigation.addListener("blur",()=>{
          //Stop listening for ecg data
          BLESignalProcessingBridge.getInstance().removeObserver(this)

         })
    
    
        return ()=>{
          unsubscribeBlur,
          subscribeFocus
        };
      }, [props.navigation]);

      this.BLESignalProcessingBridgeUpdate = ({data,signalType})=>{
        const tempData = [];  
        data.forEach(ele=>{
          tempData.push(ele);
        })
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