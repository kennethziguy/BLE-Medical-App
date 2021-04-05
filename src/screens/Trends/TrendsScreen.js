import React,{useEffect,useState} from 'react';
import { View, Text, Image,ScrollView,Dimensions } from 'react-native';
import { Avatar,Divider,Overlay } from 'react-native-elements';
import { TouchableOpacity } from 'react-native-gesture-handler';
import {MainUserManagement} from "../../model/UserManagement/MainUserManagement"
import {store_user_information} from '../../redux/actions/UserDataStorageActions/actions'
import {RemoteUserManagement} from "../../model/UserManagement/RemoteUserManagement"
import {get_remote_user_data} from '../../redux/actions/RemoteUserData/actions'
import { update_internet_state } from '../../redux/actions/AppState/actions';
import NoInternetModal from '../../components/NoInternetModal';


import {
    LineChart
} from "react-native-chart-kit";
  import {connect} from 'react-redux'
  import {updateUserSettings} from '../../redux/actions/UserDataStorageActions/actions'
import NavigationOverlayMenu from '../../components/NavigationOverlayMenu'
import UsersControlMenu from '../../components/UsersControlMenu';
import CentreAI from '../../components/CentreAI';


function TrendsScreen(props)   {
    
    const [orientationChange,setOrientationChange] = useState(false);
    const [dashboardSettingsList,setDashboardSettings] = useState(props.userSettings)
    const [visible, setVisible] = useState(false);
    const [userManager,setUserManager] = useState(new MainUserManagement(props.userProfile))
    const [remoteUserManager,setRemoteUserManager] = useState(new RemoteUserManagement(props.remoteUser))
    const [noInternetConnection,setNoInternetConnection] = useState(!props.hasInternet)

   
  
    useEffect(()=>{
        Dimensions.addEventListener("change",(window,screen)=>{
            console.log("window",window)
           setOrientationChange(!orientationChange)

        })
    },[])
    return (
        <View style={{flex:1,backgroundColor:"#000000"}}>

            <ScrollView showsHorizontalScrollIndicator={false} showsVerticalScrollIndicator={false}>
          
            
            <CentreAI/>
            
            <UsersControlMenu visible={visible} setVisible={setVisible} navigation={props.navigation} remoteUser={props.remoteUser}/>
            <View style={{flex:2.5,height:"4%"}}>
                <Text style={{color:"#8DC9AA",fontSize:24,justifyContent:"center",textAlign:"center",marginTop:-5,marginBottom:20}}>Trends</Text>
                <Divider style={{height:2,marginLeft:50,marginRight:50}}/>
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
                strokeWidth: 2,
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
            backgroundColor:"#000000",
            backgroundGradientFrom: "#000000",
            backgroundGradientTo: "#000000",
            decimalPlaces: 0, // optional, defaults to 2dp
            color: (opacity = 1) => `#43464B`,
            labelColor: (opacity = 1) => `white`,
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
                                        padding:5,margin:5,width:"20%",height:65,justifyContent:"center",alignItems:"center",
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
            <NoInternetModal visible={props.hasInternet}/> 

        </View>
    )
}
const mapStateToProps = (state)=>({
    userSettings :state.userDataStorageObject.userSettings,
    userProfile:state.userDataStorageObject.userProfile,
    remoteUser: state.remoteUserObject.currentRemoteUser,
    hasInternet: state.appStateObject.hasInternet
})
export default connect(mapStateToProps,{
    updateUserSettings,
    store_user_information,
    get_remote_user_data,
    update_internet_state,
})(TrendsScreen)
