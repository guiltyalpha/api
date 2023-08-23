## Switching between prod and dev
Need to use:
```
terraform init -reconfigure -backend-config prod-backend-config.tfvars
```
and
```
terraform init -reconfigure -backend-config dev-backend-config.tfvars
```
Before run `init` command export AWS credentials to the console.

## How to start work with a template?
1. Download and install the latest terraform
2. Expose into the local environment of terminal AWS access key and secret key or AWS SSO keys:
3. Check out `main.tf` the S3 section for tfstate remote saves.
3. From a folder of the project run: `terraform init` 
4. Create a certificate for your DNS in the AWS CertficateManager
5. Add Certificate ARN to the `variables.auto.tfvars`
6. Generate KMS key for RDS. Need to use the AWS Tools account and add to the `variables.auto.tfvars`
7. Go over the `variables.auto.tfvars` and adjust
8. Run `terraform apply`
9. After deploy need to edit `Source` section of CodePipeline pipe and approve authorization to Github.
10. Upload env file to S3. If don't do it the ECS will have a looped error.

## ENV's
In the `codepipeline-bucket-${RANDOM_NUMBERS}` need to add $ENV.env file for ECS task env.

## How to deleted it? 
Run the command `terraform destroy`

## Tfstate location
The tfstate should be saved on the AWS S3 bucket. This is described in a main.tf file, S3 section.