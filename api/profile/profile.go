package profile

type Profile struct {
	Name string `json:"name"`
}

func GetProfile() Profile {
	return Profile{"Seb"}
}
