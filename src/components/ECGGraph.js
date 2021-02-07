import React,{useEffect,useState} from 'react';
import {BLEDevice} from '../model/BLEUtils/BLEDevice';
import { GraphTimer } from '../model/GraphUtils/GraphTimer';
import {convertBinaryToInt} from '../model/BLEUtils/BinaryToInt';
import { Chart, VerticalAxis, HorizontalAxis, Line } from 'react-native-responsive-linechart'
import {GraphPlotter} from '../model/GraphUtils/GraphPlotter'
import {Alert,View} from 'react-native';
import { TouchableOpacity } from 'react-native-gesture-handler';
import { Avatar } from 'react-native-elements';


// import RnBgTask from 'react-native-bg-thread';



const grapPlotter = new GraphPlotter();

export default function ECGGraph(props){
      //Variables
   const connectedDevice = new BLEDevice(props.device);
   //Screen States
   const [graphData,setGraphData] = useState([]);
   const [replay,setReplay] = useState(false);



    //Hooks
    useEffect(() => {
        console.log("repeating screen")

        const unsubscribeFocus = props.navigation.addListener("focus",()=>{
            // const timer = new GraphTimer();
            // timer.beginTimer();
            connectedDevice.readECGData((err,ecgValue)=>{
             // console.log("timer.shouldRestart()",timer.shouldRestart())
            
                
                if(err === null && ecgValue){
                    // WriteBLEValues(convertBinaryToInt(ecgValue));
                    updateUI(ecgValue);

                }else{
                    connectedDevice.stopReadingECGData();
                   //Display error to user 
                   Alert.alert(err);
                }
          })
    
        })
    
    
        const unsubscribeBlur = props.navigation.addListener("blur",()=>{
        //   console.log("removing everything")
           connectedDevice.stopReadingECGData();
         })
    
    
        return ()=>{
          unsubscribeFocus,
          unsubscribeBlur
        };
      }, [replay]);
    
      
     
      
      
        function updateUI(base64Value){
          
            const graphValue = convertBinaryToInt(base64Value);
            
                const tempData = [];  
                 
                grapPlotter.displayECGData(graphValue).forEach(ele=>{
                   tempData.push(ele);
                 })

                //  console.log("tempData",tempData);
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
            <TouchableOpacity>
                <Avatar containerStyle={{alignSelf:"center",width:37,height:37,margin:5,marginBottom:10}} size="small"
                            rounded
                            source={require("../assets/icons/playButton.png")}
                                onPress={()=>{
                                var toReplay = null;
                                toReplay = !replay;
                                console.log("button pressed",toReplay);
                                setReplay(toReplay);
                                }}
                            />
            </TouchableOpacity>
        </View>
       
    )


}