import React,{useEffect,useState} from 'react';
import { View, Text, Image,ScrollView,Dimensions } from 'react-native';
import { Avatar,Divider,Overlay } from 'react-native-elements';
import { TouchableOpacity } from 'react-native-gesture-handler';
import {MainUserManagement} from "../../model/UserManagement/MainUserManagement"
import {store_user_information} from '../../redux/actions/UserDataStorageActions/actions'
import {RemoteUserManagement} from "../../model/UserManagement/RemoteUserManagement"
import {get_remote_user_data} from '../../redux/actions/RemoteUserData/actions'



import {
    LineChart,
  
  } from "react-native-chart-kit";
  import {connect} from 'react-redux'
  import {updateUserSettings} from '../../redux/actions/UserDataStorageActions/actions'
import NavigationOverlayMenu from '../../components/NavigationOverlayMenu'


function TrendsScreen(props)   {
    
    const [orientationChange,setOrientationChange] = useState(false);
    const [dashboardSettingsList,setDashboardSettings] = useState(props.userSettings)
    const [visible, setVisible] = useState(false);
    const [userManager,setUserManager] = useState(new MainUserManagement(props.userProfile))
    const [remoteUserManager,setRemoteUserManager] = useState(new RemoteUserManagement(props.remoteUser))


   
  
    useEffect(()=>{
        Dimensions.addEventListener("change",(window,screen)=>{
            console.log("window",window)
           setOrientationChange(!orientationChange)

        })
    },[])
    return (
        <View style={{flex:1,backgroundColor:"black"}}>

            <ScrollView showsHorizontalScrollIndicator={false} showsVerticalScrollIndicator={false}>
            <NavigationOverlayMenu visible={visible} setVisible={setVisible} navigation={props.navigation}/>

            
             <View style={{flex:1}}>
                <Image  source={require("../../assets/icons/company.png")} resizeMode='center' style={{alignSelf:"center"}}/>
                <Divider style={{height:2,marginRight:30,marginLeft:30}}/>
             </View>
            <View style={{flexDirection:"row",width:"100%",justifyContent:"space-evenly",flex:1,marginTop:10}}>
                
                <TouchableOpacity style={{alignSelf:"center",marginLeft:20,marginTop:20}} onPress={()=>setVisible(!visible)}>
                    <Image style={{width:40,height:32}}
                        source={require("../../assets/icons/hamburger.png")}/>
                </TouchableOpacity>
                {userManager.getUserType() === "Patient"?<>
                <Avatar
                        rounded
                        source={require("../../assets/icons/stuart.png")}
                        containerStyle={{marginRight:"-10%"}}
                        size='large'
                    />
                    <Avatar
                        rounded
                        source={require("../../assets/icons/physician.png")}
                        size='large'
                        containerStyle={{marginLeft:"-5%"}}
                    />
                  
                </>:
                    <Avatar
                    rounded
                    source={remoteUserManager.getRemoteUser_profile_picture()}
                    containerStyle={{alignSelf:"center"}}
                    size='large'
                    containerStyle={{marginRight:40}}
                    />
                    }
           
                    
           {userManager.getUserType() === "Patient"?
               
                <TouchableOpacity style={{alignSelf:"center",marginRight:20,marginTop:20}} onPress={()=>props.navigation.navigate("DevicesScreen")}>
                    <Image style={{width:50,height:42}}
                    source={require("../../assets/icons/device.png")}/>
                </TouchableOpacity>:
                 <View style={{alignSelf:"center",marginRight:20,marginTop:20}} />
                
            }
               
            </View>
            <View style={{flex:2.5,height:"10%"}}>
                <Text style={{color:"#8DC9AA",fontSize:24,justifyContent:"center",textAlign:"center",marginTop:20}}>Trends</Text>
            <LineChart
            data={{
            labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun","Jul"],
            datasets: [
                {
                data: [
                    Math.random() * 100,
                    Math.random() * 100,
                    Math.random() * 100,
                    Math.random() * 100,
                    Math.random() * 100,
                    Math.random() * 100,

                ],
                color: (opacity = 1) => `#00A1E0`,
                strokeWidth: 2
                
                },
                {
                    data: [
                    Math.random() * 100,
                    Math.random() * 100,
                    Math.random() * 100,
                    Math.random() * 100,
                    Math.random() * 100,
                    Math.random() * 100
                    ],
                    color: (opacity = 1) => `#9C92B0`
                },
                {
                    data: [
                    Math.random() * 100,
                    Math.random() * 100,
                    Math.random() * 100,
                    Math.random() * 100,
                    Math.random() * 100,
                    Math.random() * 100
                    ],
                    color: (opacity = 1) => `#E3A69F`
                },
                {
                    data: [
                    Math.random() * 100,
                    Math.random() * 100,
                    Math.random() * 100,
                    Math.random() * 100,
                    Math.random() * 100,
                    Math.random() * 100
                    ],
                    color: (opacity = 1) => `#8DC9AA`
                },
                
            ],
            
            }}
            withInnerLines={false}
            withHorizontalLabels={false}
            
            width={Dimensions.get("window").width } // from react-native
            height={Dimensions.get("window").height * 0.5}
            chartConfig={{
            backgroundColor: "black",
            backgroundGradientFrom: "black",
            backgroundGradientTo: "black",
            decimalPlaces: 0, // optional, defaults to 2dp
            color: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
            labelColor: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
            style: {
                borderRadius: 0,
            },
            
            }}
            style={{
            borderRadius: 16,
            width:"100%"
            
            }}
            />
               </View>
               <View style={{flexWrap:"wrap",flexDirection:"row",justifyContent:"center"}}>
                        {
                            dashboardSettingsList.map((setting,index,userSettingsList)=>{
                                console.log("Updated User settings",dashboardSettingsList)
                                return(
                                  
                                       <View key={index} style={{
                                        backgroundColor:setting.selected?setting.color:setting.defaultColor,
                                        padding:10,margin:5,width:"30%",height:65,justifyContent:"center",alignItems:"center",
                                       }}> 
                                            <Text  style={{textAlign:"center",color:"white",
                                          }}>
                                        {setting.type}
                                        </Text>
                                       </View>
                                   
                                )
                            })
                        }
                    </View>
             
            </ScrollView>

        </View>
    )
}
const mapStateToProps = (state)=>({
    userSettings :state.userDataStorageObject.userSettings,
    userProfile:state.userDataStorageObject.userProfile,
    remoteUser: state.remoteUserObject.currentRemoteUser
})
export default connect(mapStateToProps,{updateUserSettings,store_user_information,get_remote_user_data})(TrendsScreen)
