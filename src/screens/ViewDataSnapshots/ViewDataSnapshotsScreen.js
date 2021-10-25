import React,{useEffect,useState,useRef} from 'react';
import {BLESignalProcessingBridge, BLESignalProcessingBridgeConstants} from '../../model/SignalComputation/BLESignalProcessingBridge'
import {View,Text,Dimensions} from 'react-native';
import { PinchGestureHandler,State } from 'react-native-gesture-handler';
import {connect} from 'react-redux';
import { LineChart } from 'react-native-svg-charts'
import Animated from 'react-native-reanimated';
import { scale } from 'react-native-size-matters';
import { chooseSignalComputation } from '../../redux/actions/SignalComputation/actions';
import { store } from '../../redux';
import { ECGMedicalDataStreamer,ECGMedicalDataStreamerClass } from '../../model/MedicalDataStreamer';
import { LockOrientationInLandscape, LockOrientationToPortrait } from '../ScreenOrientations';
import ECGGraphHeader from '../../components/ECGGraphHeader';

  //reset the streaming buffer
  const {height} = Dimensions.get('screen');


  const ECGSignalBridge = store.getState().signalCompuationReducer.ECGSignalComputationBridge;
function ViewDataSnapshotsScreen(props){
  //Variables
  const graphRef = useRef();
  
   // States
   const [graphData,setGraphData] = useState([]);
   const [scaleGraph,setScaleGraph] = useState(new Animated.Value(1))
    //Hooks
    useEffect(() => {

        const subscribe = props.navigation.addListener('focus', () => {
          
          LockOrientationInLandscape().then().catch().finally(()=>{
            let eventArray = props.route.params.data.split(",")

            eventArray = eventArray.map((v)=>parseInt(v)).filter((v)=>v<4000)
            updateUI(eventArray)
          })

        });
        
        const unsubscribe = props.navigation.addListener('blur', () => {
          LockOrientationToPortrait()
          
        });
    
       
        return ()=>{subscribe,unsubscribe};
      }, [props.navigation]);

      useEffect(()=>{
        let eventArray = props.route.params.data.split(",")

        eventArray = eventArray.map((v)=>parseInt(v)).filter((v)=>v<4000)
        updateUI(eventArray)
      },[props.signalType])
     
        function updateUI(eventData){

            let signalType = store.getState().signalCompuationReducer.signalType
            const tempData = [];  
            if(BLESignalProcessingBridgeConstants.RAW_SIGNAL === signalType){
             eventData.forEach(ele=>{
                tempData.push(ele);
              })

              // graphRef.current.setNativeProps({
              //   data:ECGSignalBridge.displayStreamedECGData(BLESignalProcessingBridgeConstants.RAW_SIGNAL)
              // })
            }else if (BLESignalProcessingBridgeConstants.CARTOONY === signalType){

              ECGSignalBridge.displayECGData(eventData,BLESignalProcessingBridgeConstants.CARTOONY).forEach(ele=>{
                tempData.push(ele);
              })
            }else if(BLESignalProcessingBridgeConstants.SMOOTHING === signalType){
              ECGSignalBridge.movingAverageSmoothingWithData(eventData).forEach(ele=>{
                tempData.push(ele);
              })
            }else if(BLESignalProcessingBridgeConstants.BASELINE === signalType){
              ECGSignalBridge.removingBaselineWanderWithData(eventData).forEach(ele=>{
                tempData.push(ele);
              })
            }else if(BLESignalProcessingBridgeConstants.WAVELETS === signalType){
               
                ECGSignalBridge.displayECGData(eventData,BLESignalProcessingBridgeConstants.WAVELETS).forEach(ele=>{
                  tempData.push(ele);
                })
              }

              setGraphData(tempData);
           }

      


      
    return(
        <View style={{flex:1,backgroundColor:'black'}} key={1}>
            <ECGGraphHeader navigation={props.navigation}/>
            <View style={{flex:2}} key={2}>
            <PinchGestureHandler key={3} 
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
               <Animated.ScrollView  key={4} 
                     horizontal={true}
                     showsHorizontalScrollIndicator={false} 
                    
                     showsHorizontalScrollIndicator={true}
                     indicatorStyle='white'
                     style={{
                       transform:[{scale:scaleGraph}]
                     }}
          
                >
                <Text  key={5} style={[
                    {color:"white",textAlign:"center",justifyContent:"center",height:scale(20),marginTop:"10%"},
                    {transform: [{ rotate: '-90deg'}]}
                ]}>mVolts</Text>
                
                    <LineChart
                        ref={graphRef}
                        style={{ flex:5,width:height * 2, backgroundColor: 'black',borderLeftWidth:scale(2),borderBottomWidth:scale(2),borderColor:"grey"}}
                        data={graphData}
                        svg={{ 
                            stroke: '#8DC9AA' ,
                            scale:0,
                            
                        }}
                        
                        contentInset={{ top: scale(20), bottom: scale(20) }} />
                
                   
                </Animated.ScrollView>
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
  chooseSignalComputation})(ViewDataSnapshotsScreen);