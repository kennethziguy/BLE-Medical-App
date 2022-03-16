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
import { LockOrientationInLandscape, LockOrientationToPortrait } from '../ScreenOrientations';
import ECGGraphHeader from '../../components/ECGGraphHeader';
import {getSnapshotData, getSnapshotIDs} from '../../apis/snapshot/snapshotAPI'
import ECGPaperScale from '../../components/ECGPaperScale';
import { SafeAreaView } from 'react-native-safe-area-context';
  //reset the streaming buffer
  const {height} = Dimensions.get('screen');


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
            let eventArray = props.route.params.data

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
        let eventArray = props.route.params.data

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

            }else {
              BLESignalProcessingBridge.getInstance().displayECGData(eventData,333.333)
             
            }

              setGraphData(tempData);
           }

      


      
    return(
        <View style={{flex:1,backgroundColor:'black'}} key={1}>
           <SafeAreaView style={{flex:1}}>
           <ECGGraphHeader navigation={props.navigation}/>
            <ECGPaperScale data={graphData} height={height}/>
            <Text key={6} style={{color:"white",textAlign:"right",marginRight:scale(30),alignSelf:"center"}}>Time(ms)</Text>

           </SafeAreaView>
          
             
           
        </View>
       
    )


}
const mapStateToProps = state =>({
  signalType:state.signalCompuationReducer.signalType,
  newECGRecording:state.signalCompuationReducer.newECGRecording,
})
export default connect(mapStateToProps,{
  chooseSignalComputation})(ViewDataSnapshotsScreen);