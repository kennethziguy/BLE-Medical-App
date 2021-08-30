import React,{useState} from 'react'
import { View, Text,Dimensions,TouchableOpacity,StyleSheet } from 'react-native'
import {
    Dropdown,
  } from 'sharingan-rn-modal-dropdown';
  import {AreaOfService} from '../../../../model/Utils/AreaOfService'
  import {Input,Button} from 'react-native-elements'
  import { Slide } from 'native-base';
import { scale } from 'react-native-size-matters';
import { ProviderAreaOfService } from '../../containers/addAreaOfService';
import {useToast,Spinner} from 'native-base';
import { add_area_of_service } from '../../../../apis/centreProvider/CentreProvider';
import LoadingSpinner from '../../../../components/LoadingSpinner';
import { KeyboardAvoidingView } from 'react-native';
import { zipcodeRegex } from '../../../../model/Utils/validators';

const {height,width} = Dimensions.get("screen")

export default function AddPostalCode (props){
    const [country,setCountry] = useState("US");
    const [zipCode,setZipCode] = useState("");
    const [dropdownData,setDropdownData] = useState(getDropdownData())
    const [showLoadingSpinner,setLoadingSpinner] = useState(false)
    const toast = useToast()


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
      return(
        <Slide in={props.showPostalCode} style={{height:"100%"}}>
          {showLoadingSpinner?<LoadingSpinner/>:<></>}
          < >
          <KeyboardAvoidingView enabled={true} behavior='height' style={{height:"100%"}} > 
            <View style={[styles.sliderParent,{alignItems:'flex-start',height:height*0.95,width:"100%",alignSelf:"center",paddingTop:scale(5),justifyContent:"center"}]}>
                <Text style={[{fontSize:scale(24),fontWeight:"bold",color:"white",padding:scale(10),paddingTop:scale(30),paddingRight:scale(2),},styles.text_headers]}>Area of Service</Text>
              <Text style={[{fontSize:scale(16),fontWeight:"bold",textAlign:"center",color:"white",padding:scale(10),paddingRight:scale(2)},styles.text_headers]}>Add an address for patients in that area to find you!</Text>
          
                <Dropdown
                            label="Country"
                            data={dropdownData}
                            enableSearch
                            value={country}
                            onChange={(e)=>{
                                console.log("country selected",e)
                                setCountry(e)
                            }}
                            mainContainerStyle={{paddingTop:0,width:(0.98 * width),height:200,}}
                            floating
                            mode="flat"
                            elevation={5}
                            showLoader={false}
                            textInputStyle={{height:scale(62),width:'95%',paddingTop:scale(1),paddingBottom:scale(1),backgroundColor:"white",marginLeft:scale(10),marginRight:scale(10),borderRadius:scale(7),fontSize:scale(16)}}
                        />
                <View style={{height:"70%"}}>  
                <Input
                        value = {zipCode}
                        placeholder="Zip Code" 
                        inputStyle={{color:"black",height:scale(62),fontSize:scale(16),width:'100%'}}
                        containerStyle={{height:scale(70),width:(0.98 * width),marginTop:"8%"}}
                        inputContainerStyle={{paddingLeft:scale(10),borderWidth:scale(1),borderColor:"#BDBDBD",borderRadius:scale(10),backgroundColor:"white"}}
                        onChangeText={(text)=>{
                                setZipCode(text)
                        }}
                        errorMessage={zipcodeRegex.test(zipCode) === true || zipCode.length === 0?'':"Invalid zip code"}
                        errorStyle={{fontSize:scale(12)}}
                    />
                    <Button 
                        TouchableComponent={TouchableOpacity}
                        // containerStyle={{marginBottom:"80%",}}
                        buttonStyle={{backgroundColor:"#E5E1E6",width:scale(300), height:scale(52),borderRadius:scale(20),elevation:scale(200),
                        shadowColor:"#000",shadowOffset:{width:scale(0),height:scale(2)},
                        shadowOpacity:0.1,shadowRadius:scale(2) ,elevation:scale(2),alignSelf:"center",marginTop:"3%"}}
                        title="Add Address"
                        titleStyle={{color:"black",fontSize:scale(16)}}
                        onPress={()=>{
                          if(zipCode.length > 0 && zipcodeRegex.test(zipCode) &&
                          country !== null && country !== undefined && country.length > 0){
                            add_area_of_service(props.token,country,zipCode.toUpperCase().trim()).then((result)=>{
                              if(result === true){
                                ProviderAreaOfService.addAreaOfServiceForPostalCode(country);
                                toast.show({
                                  title:`${zipCode} was successfully added`,
                                  status:'success',
                                  placement:'top'
                                })
                                setLoadingSpinner(false)
                              }else{
                                toast.show({
                                  title:'We could not add this postal code.\nTry again later!',
                                  status:'error',
                                  placement:'top'
                                })
                              }
                            })
                            setLoadingSpinner(true)
                          }else{
                            toast.show({
                              title:'Please enter a valid zip code',
                              status:'error',
                              placement:'top'
                            })
                          }
                        }}/>
                </View>
                  
            </View>
            </KeyboardAvoidingView>

          </>
        </Slide>
      )
  }

  const styles =StyleSheet.create({
    sliderParent:{
      backgroundColor:'rgba(5,8,16,255)'
    },
    text_headers:{
      color:"rgba( 255, 255, 255,0.7)",
      fontSize:scale(16)
    }
  })
