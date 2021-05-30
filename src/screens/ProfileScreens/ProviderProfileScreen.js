import React,{useState,useEffect} from 'react'
import { View, Text,ListItem,ScrollView,TouchableOpacity,FlatList,SafeAreaView } from 'react-native'
import {Divider,Avatar,Input,Button,ButtonGroup,Icon} from 'react-native-elements'
import CompanySignatureComponent from '../../components/CompanySignatureComponent'
import {store_user_information,store_profile_picture} from '../../redux/actions/UserDataStorageActions/actions';
import {update_auth_state} from "../../redux/actions/AuthActions/authActions"
import {connect} from 'react-redux'
import {MainUserManagement} from "../../model/UserManagement/MainUserManagement"
import {update_user_profile, upload_profile_img} from '../../apis/userprofile/Profile'
import CentreAI from '../../components/CentreAI';
import * as ImagePicker from 'expo-image-picker';
import { update_internet_state } from '../../redux/actions/AppState/actions';
import NoInternetModal from '../../components/NoInternetModal';
import {AreaOfService} from '../../model/Utils/AreaOfService'
import {
    Dropdown,
  } from 'sharingan-rn-modal-dropdown';
import { add_area_of_service,list_area_of_service, remove_area_of_service } from '../../apis/centreProvider/CentreProvider';
import { Chip } from 'react-native-paper';
import { scale } from 'react-native-size-matters';
import CentreAIBack from '../../components/CentreAIBack';


function ProviderProfileScreen(props) {
    const [userManager,setUserManager] = useState(new MainUserManagement(props.userProfile))
    const [firstname,setFirstName] = useState(userManager.getSignedUser_firstName());
    const [lastname,setLastName] = useState(userManager.getSignedUser_last_name());
    const [zipCode,setZipCode] = useState(userManager.getSignedUser_zip_code());
    const [country,setCountry] = useState(userManager.getSignedUser_country());
    const [profilePicture,setProfilePicture] = useState(props.profilePicture)
    const [isLoading,setIsLoading] = useState(false)
    const [navigation,setNavigation] = useState(props.navigation)
    const [noInternetConnection,setNoInternetConnection] = useState(!props.hasInternet)
    const [dropdownData,setDropdownData] = useState(getDropdownData())
    const [servicesList,setServicesList] = useState([])
    useEffect(()=>{
        if(country !== null && country !== undefined && country.length > 0 ){

       list_area_of_service(props.token,country).then((result)=>{
           setServicesList(result)
       })
        }
     },[props.navigation,country])

    
    //Variable
    const zipcodeRegex = /^[a-z0-9][a-z0-9\- ]{0,10}[a-z0-9]$/i;
    

    //Methods
    let openImagePickerAsync = async () => {
        let permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
        if (permissionResult.granted === false) {
          console.log("Permission to access camera roll is required!");
        //   alert("Permission to access camera roll is required!")
          alert('Reactivate photo library permission in your phone settings to upload a new profile picture')
          return;
        }
    
        let pickerResult = await ImagePicker.launchImageLibraryAsync({base64:true,quality:0.4});
        if(pickerResult.base64 !== undefined)
            setProfilePicture(pickerResult.base64)
      }
    

      
    
      function getDropdownData(){
        const countries = Object.values(AreaOfService);
        const countryCodes = Object.keys(AreaOfService);
          const result = [];
        for(let i = 0; i < countries.length; i++){
          result.push({
          value:countryCodes[i],
          label:countries[i]
          })
        }
        return result
    }

    function removeService(index,aos){
        console.log('aos',aos)
        console.log("aos.country_id",aos.country_id)
        console.log('aos.zipCode',aos.zipCode)
        remove_area_of_service(props.token,aos.country_id,aos.zip_code).then((response)=>{
            if(response === true){
                const newList = [...servicesList];
                newList.splice(index,1);
                setServicesList(newList)
            }
        })
    }

    //Component
    function AreaOfServicesComponent(props){
     

       function keyExtractor (item, index){
           return index.toString()
       }

function renderItem(dataItem,index ){
   return(
    <View style={{}}>
        <Chip mode="outlined" 
        onClose={()=>{
           removeService(dataItem.index,dataItem.item)
        }}
        textStyle={{color:"white"}}
        style={{height:scale(36),marginTop:scale(8),backgroundColor:"#506AD4"}} onPress={() => console.log('Pressed')}>{dataItem.item.country_name},{dataItem.item.zip_code}</Chip>
    </View>
   )
} 
        return(
            (
                <FlatList
                  keyExtractor={keyExtractor}
                  data={servicesList}
                  horizontal={true}
                  renderItem={(item,index)=>renderItem(item,index)}
                  style={{margin:scale(5)}}
                />
              )
        )
    }
    return (
        <View style={{flex:1,backgroundColor:"#000000"}}> 
            <SafeAreaView style={{flex:1}}>
            <View style={{flex:3}}>
            <CentreAIBack navigation ={props.navigation}/>
            <ScrollView showsHorizontalScrollIndicator={false} showsVerticalScrollIndicator={false} > 
                <View style={{backgroundColor:"#43464B",margin:scale(20)}}>
                   
                        <Avatar
                            rounded
                            source={profilePicture === undefined || profilePicture.length === 0 ?require("../../assets/icons/doctor.png"):{uri:"data:image/png;base64," + profilePicture}}
                            containerStyle={{alignSelf:"center",marginTop:scale(20)}}
                            size={scale(50)}
                            onPress={()=>openImagePickerAsync()}
                            />
           
                    <Text style={{alignSelf:"center",color:"#CCFFE5",fontSize:scale(18),marginTop:scale(10)}}>{`${firstname} ${lastname}`}</Text>
                    <Text style={{alignSelf:"center",color:"#CCFFE5",fontSize:scale(18),marginTop:scale(2)}}>{userManager.getUserType()}</Text>
                    <View style={{flex:1}}>
                    <Input
                        value={firstname}
                        placeholder={"First Name"} 
                        inputStyle={{color:"black",height:scale(42),fontSize:scale(16)}}
                        containerStyle={{marginRight:scale(2),marginLeft:scale(2),marginBottom:scale(-10),marginTop:scale(10)}}
                        inputContainerStyle={{paddingLeft:scale(10),borderWidth:scale(1),borderColor:"#BDBDBD",borderRadius:scale(10),backgroundColor:"white"}}
                        onChangeText={(text)=>{
                            setFirstName(text)
                        }}
                    />
                    <Input
                    value={lastname}
                    placeholder={"Last Name"} 
                    inputStyle={{color:"black",height:scale(42),fontSize:scale(16)}}
                    containerStyle={{marginRight:scale(2),marginLeft:scale(2),marginBottom:scale(-10)}}
                    inputContainerStyle={{paddingLeft:scale(10),borderWidth:scale(1),borderColor:"#BDBDBD",borderRadius:scale(10),backgroundColor:"white"}}
                    onChangeText={(text)=>{
                        setLastName(text)
                    }}
                    />
                  <View style={{flexDirection:"row",justifyContent:"flex-start"}}>
                     <Text style={{fontSize:scale(18),color:"white",padding:scale(10),paddingRight:scale(2)}}>Area of Service</Text>
                     
                        <Icon
                        solid
                        name='add'
                        type='Ionicons'
                        size={scale(20)}
                        color='#8DC9AA'
                        onPress={() => {
                            if(zipcodeRegex.test(zipCode) === true && zipCode.length > 0 && country.length >  0 ){
                                console.log("adding area of services ")
                                add_area_of_service(props.token,country,zipCode).then((result)=>{
                                    if(result === true){
                                        const newAOS = [...servicesList];
                                        newAOS.unshift({country_id:country,country_name:AreaOfService[country],zip_code:zipCode})
                                        console.log("newAOS",newAOS)
                                        setServicesList(newAOS)
                                    }
                                })
                            }
                           
                        }} />
                  </View>
                   
                   <Input
                        value = {zipCode}
                        placeholder={"Zip Code"} 
                        inputStyle={{color:"black",height:scale(42),fontSize:scale(16)}}
                        containerStyle={{marginRight:scale(2),marginLeft:scale(2),marginBottom:scale(-10)}}
                        inputContainerStyle={{paddingLeft:scale(10),borderWidth:scale(1),borderColor:"#BDBDBD",borderRadius:scale(10),backgroundColor:"white"}}
                        onChangeText={(text)=>{
                                setZipCode(text)
                        }}
                        errorMessage={zipcodeRegex.test(zipCode) === true || zipCode.length === 0?'':"Invalid zip code"}
                        errorStyle={{fontSize:scale(12),marginBottom:scale(30)}}
                    />
                  <Dropdown
                    label="Country"
                    data={dropdownData}
                    enableSearch
                    value={country}
                    onChange={(e)=>{
                        console.log("country selected",e)
                        setCountry(e)
                    }}
                    floating
                    rippleColor="#595959"
                    elevation={2}
                    showLoader={false}
                    textInputStyle={{height:scale(42),paddingTop:scale(1),paddingBottom:scale(1),backgroundColor:"white",marginLeft:scale(10),marginRight:scale(10),borderRadius:scale(7),marginTop:scale(-20),fontSize:scale(16)}}
                />
                     
                    </View>
                    <AreaOfServicesComponent/> 
                </View>


            </ScrollView>
            </View>
           <View style={{flex:1,marginTop:scale(7)}}>
                <Button 
                        TouchableComponent={TouchableOpacity}
                        buttonStyle={{backgroundColor:"#8DC9AA",width:scale(300), height:scale(52),borderRadius:scale(100),elevation:scale(200),alignItems:"center",justifyContent:'center',
                        shadowColor:"#000",shadowOffset:{width:scale(0),height:scale(2)},
                        shadowOpacity:0.1,shadowRadius:scale(2) ,elevation:scale(2),alignSelf:"center"}}
                        title="Save"
                        titleStyle={{color:"black",fontSize:scale(16)}}
                        loading={isLoading}
                        onPress={()=>{
                                if(zipCode !== undefined && zipCode !== null &&
                                    country !== undefined && country !== null &&
                                    firstname !== null && firstname !== undefined &&
                                    lastname !== null && lastname !== undefined
                                && firstname.length > 0 && lastname.length > 0 &&
                                 zipCode.length > 0 && country.length > 0)
                                 {
                                    const updatedUserProfile = props.userProfile;
                        updatedUserProfile['first_name'] = firstname;
                        updatedUserProfile['last_name'] = lastname;
                        updatedUserProfile['zip_code'] = zipCode;
                        updatedUserProfile['country'] = country;
                    
                            update_user_profile(updatedUserProfile,props.token).then(()=>{
                            return  upload_profile_img(props.token,profilePicture)
                            }).then(()=>{
                                store_user_information(updatedUserProfile)
                                store_profile_picture(profilePicture)
                            }).catch(()=>{
                                setIsLoading(false)
                            }).finally(()=>{
                                navigation.navigate("ProviderDashboardScreen")
                            })
                                                setIsLoading(true)
                        }
                            
                        }}/>
                    <Button 
                        TouchableComponent={TouchableOpacity}
                        buttonStyle={{backgroundColor:"#E5E1E6",width:scale(300), height:scale(52),borderRadius:scale(100),elevation:scale(200),alignItems:"center",justifyContent:'center',
                        shadowColor:"#000",shadowOffset:{width:scale(0),height:scale(2)},
                        shadowOpacity:0.1,shadowRadius:scale(2) ,elevation:scale(2),alignSelf:"center",marginTop:scale(10)}}
                        title="Reset Password"
                        titleStyle={{color:"black",fontSize:scale(16)}}
                        onPress={()=>props.navigation.navigate("ForgotPasswordScreen")}/>
                  
                    
           </View>
         
            <NoInternetModal visible={props.hasInternet}/> 
            </SafeAreaView>
        </View>
    )
}

const mapStateToProps = state=>({
    userProfile:state.userDataStorageObject.userProfile,
    userSettings:state.userDataStorageObject.userSettings,
    token: state.authRespObject.token,
    profilePicture: state.userDataStorageObject.profilePicture,
    hasInternet: state.appStateObject.hasInternet
})
export default connect(mapStateToProps,{
    store_user_information,
    update_auth_state,
    update_internet_state
})(ProviderProfileScreen)