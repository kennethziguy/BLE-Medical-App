import React,{useEffect,useState} from 'react';
import {convertBinaryToInt} from '../model/BLEUtils/BinaryToInt';
import { Chart, VerticalAxis, HorizontalAxis, Line } from 'react-native-responsive-linechart'
import {GraphPlotter} from '../model/GraphUtils/GraphPlotter'
import {Alert,View,Text} from 'react-native';
import { TouchableOpacity } from 'react-native-gesture-handler';
import { Avatar,Overlay,Slider,Button } from 'react-native-elements';
import {connect} from 'react-redux';
import { setConnectedDevice} from '../redux/actions/DeviceActions/actions';
import BLESampleRate from '../model/BLEUtils/BLESampleRate';
import {DataPersister} from '../database/DataPersister'
import {TempLocalDatabase} from '../database/TempLocalDatabase'
import { LineChart,XAxis,YAxis } from 'react-native-svg-charts'

const grapPlotter = new GraphPlotter();



function ECGGraph(props){
   //Screen States
   const [graphData,setGraphData] = useState([]);
   const [play,setPlay] = useState(true);
   const [connectedDevice,setDevice] = useState(props.connectedDevice);
   const [dataPersister,setDataPersister] = useState(new DataPersister(props.token))



    //Hooks
      useEffect(() => {
          //Get ready to save  raw ecg signal both locally and remotely
        dataPersister.init_dataPersister_storage_bucket(new TempLocalDatabase())
        dataPersister.persist_raw_ecg_signal();

        // Add your events here
        const unsubscribeBlur = props.navigation.addListener("blur",()=>{
            dataPersister.stop_persisting_raw_ecg_signal()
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

            //persist the raw ecg data
            dataPersister.collect_raw_ecg_signal(graphValue);
            
            //Plot the data 
                const tempData = [];  
                 
                grapPlotter.displayECGData(graphValue).forEach(ele=>{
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
                    updateUI(ecgValue);

                }else{ 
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
            <View style={{flex:2}}>
               <View style={{flexDirection:"row",flex:1}}>
                <Text style={[
                    {color:"white",textAlign:"center",justifyContent:"center"},
                   
                ]}>mVolts</Text>
                    <LineChart
                        style={{ height: "100%", width: '89%',alignSelf:"center", backgroundColor: 'black',borderLeftWidth:2,borderBottomWidth:2,borderColor:"grey"}}
                        data={graphData}
                        svg={{ 
                            stroke: '#8DC9AA' ,
                            scale:2,
                            
                        }}
                        contentInset={{ top: 20, bottom: 20 }} >
                
                    </LineChart>
               </View>
               <Text style={{color:"white",textAlign:"right",marginRight:30,justifyContent:"flex-end"}}>Time(ms)</Text>
            </View>
             
            <TouchableOpacity onPress={()=>{
                                    var tempPlayState = !play;
                                    setPlay(tempPlayState)
                                }}
                                style={{width:37,height:37,alignSelf:"center"}}>
                <Avatar containerStyle={{alignSelf:"center",margin:5,marginBottom:10}} size="small"
                            rounded
                            source={require("../assets/icons/play.png")}
                                
                            />
            </TouchableOpacity>
        </View>
       
    )


}
const mapStateToProps = state =>({
    connectedDevice: state.devicesObject.connectedDevice,
  })
export default connect(mapStateToProps,{setConnectedDevice})(ECGGraph);