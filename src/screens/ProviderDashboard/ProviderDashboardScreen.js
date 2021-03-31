import React,{useState} from 'react'
import { View, Text,ScrollView,Image,TouchableOpacity,FlatList,BackHandler } from 'react-native'
import {Button,Avatar,ListItem,Overlay,Divider} from 'react-native-elements'
import {MainUserManagement} from "../../model/UserManagement/MainUserManagement"
import CompanySignatureComponent from '../../components/CompanySignatureComponent'
import {connect} from 'react-redux';
import {store_user_information} from '../../redux/actions/UserDataStorageActions/actions'
import {logout} from '../../apis/authentication/authentication'
import {get_invite_token} from '../../apis/authentication/authentication'
import {update_auth_state} from '../../redux/actions/AuthActions/authActions'
import {get_remote_user_data} from '../../redux/actions/RemoteUserData/actions'
// "MlqMpWIOewsE54Dn"


function ProviderDashboardScreen(props) {
    
    const [userManager,setUserManager] = useState(new MainUserManagement(props.userProfile))
    const [visible, setVisible] = useState(false);

    const toggleOverlay = () => {
      setVisible(!visible);
    };
    function renderElement({item,i}){
       return(
                <ListItem  key={i} bottomDivider containerStyle={{margin:5,backgroundColor:"#DBE2E9"}}
                onPress={()=>{
                    console.log("Item",item)
                    props.navigation.navigate("DashboardScreens")
                    get_invite_token({session_token:props.token,requested_user_type:userManager.getUserType() === "Provider"? "patient":"provider"})
                    get_remote_user_data(item)
                }}> 
                    <Avatar source={item.profile_picture} rounded={true} size='medium' />
                    <ListItem.Content>
                    <ListItem.Title>{item.first_name + " " + item.last_name}</ListItem.Title>
                    <ListItem.Subtitle>{item.location}</ListItem.Subtitle>
                    </ListItem.Content>
                </ListItem>
       )
    }

    const list = [
        {
          first_name: 'Stuart',
          last_name:'McClure',
          profile_picture: require("../../assets/icons/stuart.png"),
          location: 'Newport Beach,CA'
        },
        {
            first_name: 'Jilian',
            last_name:'Moore',
            profile_picture: require("../../assets/icons/Ellipse6.png"),
            location: 'Huntingtone Beach,CA'
          },
          {
            first_name: 'Jim',
            last_name:'Beam',
            profile_picture: require("../../assets/icons/Ellipse7.png"),
            location: 'Los Angeles,CA'
          },
          {
            first_name: 'Jack',
            last_name:'Daniels',
            profile_picture: require("../../assets/icons/Ellipse8.png"),
            location: 'Seal Beach,CA'
          },
         
                 
      ]
    return (
        <View style={{flex:1,backgroundColor:"#000000"}}> 
           <Overlay isVisible={visible} onBackdropPress={toggleOverlay}
                    overlayStyle={{position:"absolute",top:"10%",left:"5%",height:270,width:253,backgroundColor:"#000000"}}>
                <View style={{flex:1}}>
               
                <TouchableOpacity onPress={()=>{
                    props.navigation.navigate("ProviderProfileScreen");
                    toggleOverlay()
                }}>
                    <Text style={{fontSize:22,padding:8,color:"white"}}>Profile</Text>
                </TouchableOpacity>
               
                <Divider style={{height:2,marginRight:"70%",marginTop:5}}/>

                <TouchableOpacity onPress={()=>{
                    logout({session_token:props.token}).then((response)=>{
                        if(response.logout_succeeded === true){
                            update_auth_state(false,response.previous_token)
                        }
                    }).finally(()=>{
                        toggleOverlay()
                    })
                }}>
                    <Text style={{fontSize:22,padding:8,color:"white"}}>Logoff</Text>
                </TouchableOpacity>
                <Divider style={{height:2,marginRight:"70%",marginTop:5}}/>

                <TouchableOpacity>
                    <Text style={{fontSize:22,padding:8,color:"white"}}>Help</Text>
                </TouchableOpacity> 
                <TouchableOpacity onPress={()=>{
                    BackHandler.exitApp();
                    toggleOverlay()
                }}>
                    <Text style={{fontSize:22,padding:8,color:"white"}}>Quit</Text>
                </TouchableOpacity>


                </View>
            </Overlay>
        <View style={{flex:5}}>
                <Image  source={require("../../assets/icons/company.png")} resizeMode='center' style={{alignSelf:"center"}}/>
                <Divider style={{height:2,marginRight:30,marginLeft:30}}/>
                <View >
                <TouchableOpacity style={{alignSelf:"flex-start",position:"absolute",top:40,marginLeft:20}} onPress={()=>toggleOverlay()}>
                    <Image style={{width:40,height:32}}
                        source={require("../../assets/icons/hamburger.png")}/>
                </TouchableOpacity>
                  <Avatar
                      rounded
                      source={require("../../assets/icons/physician.png")}
                      containerStyle={{alignSelf:"center",justifyContent:"flex-start",marginTop:20}}
                      size='large'
                      />
                </View>
                <Text style={{alignSelf:"center",color:"#CCFFE5",fontSize:18,marginTop:10}}>Dr. {userManager.getSignedUser_firstName() + " " + userManager.getSignedUser_last_name()}</Text>
               <View style={{margin:10,flex:2}}>
                <FlatList
                        data={list}
                        renderItem={renderElement}
                        showsVerticalScrollIndicator={false}
                        showsHorizontalScrollIndicator={false}
                    />
               </View>
        </View>
            
       <View style={{flex:1}}>
            <Button 
                TouchableComponent={TouchableOpacity}
                buttonStyle={{backgroundColor:"#8DC9AA",width:311, height:52,borderRadius:100,elevation:200,alignItems:"center",justifyContent:'center',
                shadowColor:"#000",shadowOffset:{width:0,height:2},
                shadowOpacity:0.1,shadowRadius:2 ,elevation:2,alignSelf:"center"}}
                title="Logout"
                titleStyle={{color:"black"}}
                onPress={()=>{
                        logout({session_token:props.token})
                }}/>
                
                <CompanySignatureComponent />
       </View>
    </View>
    )
}

const mapStateToProps = state=>({
    userProfile:state.userDataStorageObject.userProfile,
    token: state.authRespObject.token
})
export default  connect(mapStateToProps,{store_user_information,update_auth_state})(ProviderDashboardScreen)