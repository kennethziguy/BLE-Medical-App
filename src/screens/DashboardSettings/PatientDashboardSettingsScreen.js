import React,{useState} from 'react'
import { View, Text,Dimensions,ScrollView,TouchableOpacity } from 'react-native'
import {Button,CheckBox,Icon,Overlay} from 'react-native-elements'
import CompanySignatureComponent from '../../components/CompanySignatureComponent';
import {connect} from 'react-redux'
import { updateUserSettings, update_device_information} from '../../redux/actions/UserDataStorageActions/actions'
import {store_user_information} from '../../redux/actions/UserDataStorageActions/actions';
import {update_auth_state} from "../../redux/actions/AuthActions/authActions"
import {update_user_config} from '../../apis/userprofile/Profile'
import CentreAI from '../../components/CentreAI';
import { update_internet_state } from '../../redux/actions/AppState/actions';
import NoInternetModal from '../../components/NoInternetModal';
import { scale } from 'react-native-size-matters';
import { SafeAreaView } from 'react-native';
import CentreAIBack from '../../components/CentreAIBack';

 function DashboardSettingsScreen(props) {
    const [updatedSettings,setUpdatedSettings] = useState(false)
    const [scrollviewHeight,setScrollViewheight] = useState(Dimensions.get('window').height * 0.6)
    const [noInternetConnection,setNoInternetConnection] = useState(!props.hasInternet)
    const [deviceInformation,setDeviceInformation] = useState(props.deviceInformation)
    const [visible, setVisible] = useState(false);

    let newSettingsList = [...props.userSettings];
    

    
    return (
        <View style={{flex:1,backgroundColor:"#000000"}}>
            <SafeAreaView style={{flex:1}}> 
            <CentreAIBack navigation ={props.navigation}/>
                 <View style={{backgroundColor:"#000000",height:"65%",margin:scale(10),marginTop:scale(-10)}}>
                 <ScrollView showsHorizontalScrollIndicator={false} showsVerticalScrollIndicator={false} > 
                    <Text style={{color:"white",textAlign:"center",marginTop:scale(8),marginBottom:scale(4),fontSize:scale(18),}}>Dashboard Settings</Text>
                    <View style={{height:"30%",flexWrap:"wrap",flexDirection:"row",justifyContent:"flex-start",borderWidth:scale(3),paddingTop:scale(3),borderColor:"white",margin:scale(7),padding:scale(2),paddingBottom:0,marginBottom:scale(-5)}}>
                        {
                            newSettingsList.map((setting,index)=>{
                                return(
                                   <TouchableOpacity key={index} onPress={()=>{
                                    newSettingsList[index].selected = !newSettingsList[index].selected;
                                    //    updateUserSettings(userSettingsList)
                                       setUpdatedSettings(!updatedSettings)
                                   }} style={{backgroundColor:setting.selected?setting.color:setting.defaultColor,padding:scale(5),
                                   borderRadius:2,borderWidth:scale(3),borderColor:"white",margin:scale(1.2),width:"24%",height:"43%",justifyContent:"center"}}>
                                        <Text style={{textAlign:"center",color:"white",fontSize:scale(12)}} adjustsFontSizeToFit={true} allowFontScaling={true} numberOfLines={2}>{setting.type}</Text>
                                   </TouchableOpacity>
                                )
                            })
                        }
                    </View>
                    <Text style={{color:"white",textAlign:"center",marginTop:scale(12),marginBottom:scale(2),fontSize:scale(18)}}>Centre AI</Text>
                    <View style={{height:"45%",borderWidth:scale(3),borderColor:"white",margin:scale(10)}}>
                        <View style={{flexDirection:"row",alignItems:"center",alignContent:"center"}}>
                            <Text style={{color:"#8DC9AA",flex:3,fontSize:scale(14),padding:scale(10),marginLeft:scale(10),textAlign:"left"}}>App version:</Text>
                            <Text style={{color:"white",flex:3,fontSize:scale(14)}}>{props.appVersion}</Text>
                        </View>
                        <View style={{flexDirection:"row",alignItems:"center",alignContent:"center"}}>
                            <Text style={{color:"#8DC9AA",flex:3,fontSize:scale(14),padding:scale(10),marginLeft:scale(10),textAlign:"left"}}>Hardware version:</Text>
                            <Text style={{color:"white",flex:3,fontSize:scale(14)}}>{deviceInformation.hardware}</Text>
                        </View>
                        <View style={{flexDirection:"row",alignItems:"center",alignContent:"center"}}>
                            <Text style={{color:"#8DC9AA",flex:3,fontSize:scale(14),padding:scale(10),marginLeft:scale(10),textAlign:"left"}}>Firmware version:</Text>
                            <Text style={{color:"white",flex:3,fontSize:scale(14)}}>{deviceInformation.firmware}</Text>
                        </View>
                        <View style={{flexDirection:"row",alignItems:"center",alignContent:"center"}}>
                            <Text style={{color:"#8DC9AA",flex:3,fontSize:scale(14),padding:scale(10),marginLeft:scale(10),textAlign:"left"}}>Manufacturer:</Text>
                            <Text style={{color:"white",flex:3,fontSize:scale(14)}}>{deviceInformation.manufacturer}</Text>
                        </View>
                        
                        
                    </View>
                    
                    
                    </ScrollView>
                 </View>
                
                <Button 
                    TouchableComponent={TouchableOpacity}
                    buttonStyle={{backgroundColor:"#8DC9AA",width:scale(311), height:scale(52),borderRadius:scale(100),elevation:scale(200),alignItems:"center",justifyContent:'center',
                    shadowColor:"#000",shadowOffset:{width:0,height:scale(2)},
                    shadowOpacity:0.1,shadowRadius:scale(2) ,elevation:scale(2),alignSelf:"center"}}
                    title="Save"
                    titleStyle={{color:"black"}}
                    onPress={()=>{
                        update_user_config({
                            user_settings:newSettingsList
                        },props.token)
                        updateUserSettings(newSettingsList)
                        props.navigation.goBack()

                    }}/>
                    <NoInternetModal visible={props.hasInternet}/> 
            </SafeAreaView>
            
        </View>
    )
}
const mapStateToProps = (state)=>({
    userSettings :state.userDataStorageObject.userSettings,
    userProfile:state.userDataStorageObject.userProfile,
    token: state.authRespObject.token,
    hasInternet: state.appStateObject.hasInternet,
    deviceInformation:state.userDataStorageObject.deviceInformation,
    appVersion:state.userDataStorageObject.appVersion,
})
export default connect(mapStateToProps,{updateUserSettings,
    store_user_information,
    update_auth_state,
    update_internet_state,
    update_device_information,
})(DashboardSettingsScreen)