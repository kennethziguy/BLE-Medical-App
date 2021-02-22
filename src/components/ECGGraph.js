import React,{useEffect,useState} from 'react';
import {convertBinaryToInt} from '../model/BLEUtils/BinaryToInt';
import { Chart, VerticalAxis, HorizontalAxis, Line } from 'react-native-responsive-linechart'
import {GraphPlotter} from '../model/GraphUtils/GraphPlotter'
import {Alert,View} from 'react-native';
import { TouchableOpacity } from 'react-native-gesture-handler';
import { Avatar,Overlay,Slider,Button } from 'react-native-elements';
import {connect} from 'react-redux';
import { setConnectedDevice} from '../redux/actions/DeviceActions/actions';
import BLESampleRate from '../model/BLEUtils/BLESampleRate'



const grapPlotter = new GraphPlotter();

function ECGGraph(props){
   //Screen States
   const [graphData,setGraphData] = useState([]);
   const [play,setPlay] = useState(true);
   const [connectedDevice,setDevice] = useState(props.connectedDevice);



    //Hooks
      useEffect(() => {
        // Add your events here
        const unsubscribeBlur = props.navigation.addListener("blur",()=>{
            connectedDevice.stopReadingECGData().then().catch();
         })
    
         const callback = ()=>{
            startReadingECG(true)
         }
         const EventEmitter = BLESampleRate.getEventEmitter();
         EventEmitter.on(BLESampleRate.samplerate_event_name,callback);
    
        return ()=>{
          unsubscribeBlur,
          EventEmitter.removeListener(BLESampleRate.samplerate_event_name,callback)
        };
      }, [props.navigation]);
     
      useEffect(()=>{
            startReadingECG(play);

      },[play])
      


     
      
   

      
        function updateUI(base64Value){
          
            const graphValue = convertBinaryToInt(base64Value);
            
                const tempData = [];  
                 
                grapPlotter.displayECGData(graphValue,props.sampleRate).forEach(ele=>{
                   tempData.push(ele);
                 })
                  setGraphData(tempData);
            
                
           }

        function getXOrigin(){
            if(graphData.length > 0){
                return graphData[0].x;
            }else{
                return 0;
            }
        }

        function getYOrigin(){
            if(graphData.length > 0){
                return graphData[0].y;
            }else{
                return 0;
            }
        }

     
        function startReadingECG(isReadingECG){

           if(isReadingECG === true){ // Start reading ecg
            connectedDevice.readECGData((err,ecgValue)=>{
                
                
                if(err === null && ecgValue){
                    // WriteBLEValues(convertBinaryToInt(ecgValue));
                    updateUI(ecgValue);

                }else{
                    // connectedDevice.stopReadingECGData();
                    //Display error to user 
                    Alert.alert(err);
                }
            })

           }else{ //disconnect from device to stop reading ecg
               connectedDevice.stopReadingECGData().then(()=>{
                Alert.alert("Disconnection from metronome device was successful")   

               }).catch((err)=>{console.log(err)})
              
           }
           
        }

       
      
    return(
        <View style={{flex:1}}>
            <Chart
                style={{ height: "80%", width: '100%', backgroundColor: '#eee'}}
                xDomain={{ min: grapPlotter.getMinX(), max: grapPlotter.getMaxX() }}
                yDomain={{ min:grapPlotter.getMinY(), max:grapPlotter.getMaxY() }}
                padding={{ left: 20, top: 10, bottom: 10, right: 10 }}
                viewport={{ 
                    initialOrigin: {x :getXOrigin() ,y:getYOrigin()},
                    size:{width: graphData.length === 0 ? 1:graphData.length} 
                    }}
                padding={{ left: 40, bottom: 30, right: 20,top:30 }}
            >
                <VerticalAxis />
                <HorizontalAxis  />
                <Line data={graphData.length == 0 ?[{x:0,y:0}]:graphData}  smoothing="none" theme={{ stroke: { color: 'red', width: 1 } }} />
            </Chart>
            <TouchableOpacity onPress={()=>{
                                    var tempPlayState = !play;
                                    setPlay(tempPlayState)
                                }}>
                <Avatar containerStyle={{alignSelf:"center",width:37,height:37,margin:5,marginBottom:10}} size="small"
                            rounded
                            source={require("../assets/icons/playButton.png")}
                                
                            />
            </TouchableOpacity>
        </View>
       
    )


}
const mapStateToProps = state =>({
    connectedDevice: state.devicesObject.connectedDevice,
  })
export default connect(mapStateToProps,{setConnectedDevice})(ECGGraph);